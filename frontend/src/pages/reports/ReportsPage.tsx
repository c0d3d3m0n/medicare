import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { fetchReports, uploadReport, verifyReport } from "../../api/reports";
import { fetchPatientsDirectory } from "../../api/directory";
import { useAuth } from "../../hooks/useAuth";
import { PageHeader } from "../../components/ui/PageHeader";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { TextArea } from "../../components/ui/TextArea";
import { Card } from "../../components/ui/Card";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import type { MedicalReport } from "../../types/api";

const schema = z.object({
  patient: z.string().min(1, "Patient ID is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  report_type: z.enum(["LAB", "PRESCRIPTION", "IMAGING", "OTHER"]),
  file: z.instanceof(File, { message: "A report file is required" }),
});

type FormValues = z.infer<typeof schema>;

export const ReportsPage: React.FC = () => {
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const reportsQuery = useQuery({
    queryKey: ["reports", "list"],
    queryFn: () => fetchReports({ page: "1" }),
  });

  const [selectedFileName, setSelectedFileName] = useState<string>("");

  const uploadMutation = useMutation({
    mutationFn: uploadReport,
    onSuccess: () => {
      reportsQuery.refetch();
      reset();
      setSelectedFileName("");
    },
    onError: (err: unknown) => setError(err instanceof Error ? err.message : "Failed to upload report"),
  });

  const verifyMutation = useMutation({
    mutationFn: verifyReport,
    onSuccess: () => reportsQuery.refetch(),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const reports = reportsQuery.data?.results ?? [];
  const canUpload = user?.role === "LAB_TECH" || user?.role === "PATIENT";
  const canVerify = user?.role === "DOCTOR" || user?.role === "ADMIN";
  const fileRegister = register("file");
  const patientDirectoryQuery = useQuery({
    queryKey: ["patient-directory"],
    queryFn: fetchPatientsDirectory,
    enabled: user?.role === "LAB_TECH" || user?.role === "ADMIN",
  });

  useEffect(() => {
    if (user?.role === "PATIENT") {
      setValue("patient", String(user.id));
    }
  }, [user, setValue]);

  const onSubmit = (values: FormValues) => {
    setError(null);
    uploadMutation.mutate({
      patient: Number(values.patient),
      title: values.title,
      description: values.description,
      report_type: values.report_type,
      file: values.file,
    });
  };

  return (
    <div>
      <PageHeader title="Reports" description="Access and manage lab reports and prescriptions." />

      {user?.role === "PATIENT" ? (
        <Card className="section-gap" title="Your Patient ID">
          <p className="topbar__subtitle">Share this ID when labs or doctors request it.</p>
          <p className="list-card__title" style={{ marginTop: "8px" }}>
            {user.id}
          </p>
        </Card>
      ) : null}

      {user?.role === "LAB_TECH" || user?.role === "ADMIN" ? (
        <Card className="section-gap" title="Patient directory">
          <p className="topbar__subtitle">
            Reference patient IDs when uploading reports. This list shows all registered patients.
          </p>
          <ul className="list-reset stack-sm" style={{ marginTop: "16px", maxHeight: "240px", overflowY: "auto" }}>
            {patientDirectoryQuery.data?.map((patient) => (
              <li key={patient.id} className="list-card">
                <p className="list-card__title">
                  {patient.full_name} <span className="badge badge--pending">ID: {patient.id}</span>
                </p>
                <p className="list-card__meta">{patient.email}</p>
              </li>
            )) ?? (
              <li className="empty-state">No patients found.</li>
            )}
          </ul>
        </Card>
      ) : null}

      {canUpload ? (
        <Card title="Upload new report">
          <form className="form-grid form-grid--two" onSubmit={handleSubmit(onSubmit)}>
            {user?.role === "LAB_TECH" || user?.role === "ADMIN" ? (
              <Select label="Patient" {...register("patient")} error={errors.patient?.message}>
                <option value="">Select patient</option>
                {patientDirectoryQuery.data?.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.full_name} (ID: {patient.id})
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                label="Patient ID"
                {...register("patient")}
                error={errors.patient?.message}
                readOnly
              />
            )}
            <Select label="Report Type" {...register("report_type")} error={errors.report_type?.message}>
              <option value="">Select type</option>
              <option value="LAB">Lab Report</option>
              <option value="PRESCRIPTION">Prescription</option>
              <option value="IMAGING">Imaging</option>
              <option value="OTHER">Other</option>
            </Select>
            <Input label="Title" {...register("title")} error={errors.title?.message} />
            <label className="form-field">
              <span className="form-field__label">File</span>
              <input
                type="file"
                name={fileRegister.name}
                ref={fileRegister.ref}
                onChange={(event) => {
                  fileRegister.onChange(event);
                  const file = event.target.files?.[0];
                  if (file) {
                    setValue("file", file, { shouldValidate: true });
                    setSelectedFileName(file.name);
                  }
                }}
                accept=".pdf,.png,.jpg,.jpeg"
                className="form-field__input"
              />
              {errors.file ? <span className="form-field__error">{errors.file.message}</span> : null}
              {selectedFileName ? (
                <span className="topbar__subtitle" style={{ marginTop: "6px" }}>
                  Selected file: {selectedFileName}
                </span>
              ) : null}
            </label>
            <TextArea
              className="form-grid__full"
              rows={3}
              label="Description"
              {...register("description")}
              error={errors.description?.message}
            />
            <div className="flex-between" style={{ gridColumn: "1 / -1" }}>
              <ErrorAlert message={error} />
              <Button type="submit" disabled={uploadMutation.isPending}>
                Upload
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="stack-lg section-gap">
        {reports.length === 0 ? (
          <Card>
            <p className="empty-state">No reports available yet.</p>
          </Card>
        ) : (
          reports.map((report: MedicalReport) => (
            <Card key={report.id} title={report.title}>
              <div className="flex-between">
                <div>
                  <p className="badge">{report.report_type}</p>
                  <p style={{ marginTop: "8px" }}>
                    Patient: <span className="font-medium">{report.patient_name}</span>
                  </p>
                  <p className="topbar__subtitle" style={{ marginTop: "6px" }}>
                    Uploaded {new Date(report.created_at).toLocaleString()} •{" "}
                    {report.verified_by_doctor ? "Verified" : "Pending Verification"}
                  </p>
                  {report.ai_summary ? (
                    <div className="ai-summary" style={{ marginTop: "14px" }}>
                      {report.ai_summary.slice(0, 220)}
                      {report.ai_summary.length > 220 ? "…" : ""}
                    </div>
                  ) : null}
                </div>
                <div className="stack-sm" style={{ alignItems: "flex-end" }}>
                  <a
                    className="btn btn--ghost"
                    href={report.file}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download report
                  </a>
                  {canVerify && !report.verified_by_doctor ? (
                    <Button onClick={() => verifyMutation.mutate(report.id)}>Verify Report</Button>
                  ) : null}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

