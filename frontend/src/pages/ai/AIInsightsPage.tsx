import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { deleteAIInsight, fetchAIInsights, fetchAIStatus, requestAnalysis } from "../../api/ai";
import { fetchReports } from "../../api/reports";
import { useAuth } from "../../hooks/useAuth";
import { PageHeader } from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import { TextArea } from "../../components/ui/TextArea";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { ErrorAlert } from "../../components/ui/ErrorAlert";

const schema = z
  .object({
    prompt: z.string().min(10, "Provide more context for the AI assistant."),
    report: z.string().optional(),
    attachment: z.instanceof(File).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.report && !data.attachment) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select an existing report or upload a file for analysis.",
        path: ["attachment"],
      });
    }
  });

type FormValues = z.infer<typeof schema>;

export const AIInsightsPage: React.FC = () => {
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const insightsQuery = useQuery({
    queryKey: ["ai-insights", "list"],
    queryFn: fetchAIInsights,
  });

  const reportsQuery = useQuery({
    queryKey: ["reports", "for-ai"],
    queryFn: () => fetchReports({ page: "1" }),
    enabled: Boolean(user),
  });

  const statusQuery = useQuery({
    queryKey: ["ai-status"],
    queryFn: fetchAIStatus,
    enabled: Boolean(user),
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

  const analysisMutation = useMutation({
    mutationFn: requestAnalysis,
    onSuccess: () => {
      insightsQuery.refetch();
      reset();
    },
    onError: (err: unknown) => setError(err instanceof Error ? err.message : "AI analysis request failed"),
  });

  const insights = insightsQuery.data?.results ?? [];
  const reports = reportsQuery.data?.results ?? [];
  const canRequest = user?.role === "PATIENT" || user?.role === "DOCTOR" || user?.role === "ADMIN";
  const attachmentRegister = register("attachment");
  const aiEnabled = statusQuery.data?.enabled ?? false;

  const deleteInsightMutation = useMutation({
    mutationFn: deleteAIInsight,
    onSuccess: () => {
      setDeleteError(null);
      insightsQuery.refetch();
    },
    onError: (err: unknown) => {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete insight.");
    },
  });

  const onSubmit = (values: FormValues) => {
    setError(null);
    const selectedReport = values.report ? reports.find((report) => report.id === Number(values.report)) : undefined;
    if ((user?.role === "DOCTOR" || user?.role === "ADMIN") && !selectedReport) {
      setError("Select an existing report when requesting analysis as a doctor or administrator.");
      return;
    }
    const patientId = user?.role === "PATIENT" ? user?.id : selectedReport?.patient;
    if (!patientId) {
      setError("Unable to determine patient for this request.");
      return;
    }
    analysisMutation.mutate({
      patient: patientId,
      report: selectedReport?.id,
      prompt: values.prompt,
      attachment: values.attachment instanceof File ? values.attachment : undefined,
    });
  };

  return (
    <div>
      <PageHeader
        title="AI Assistant"
        description="Generate simplified explanations and recommendations with the Gemini-powered assistant."
      />

      {canRequest && aiEnabled ? (
        <Card title="Request AI analysis">
          <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
            <Select label="Existing report (optional)" {...register("report")}>
              <option value="">Select a report to analyse</option>
              {reports.map((report) => (
                <option key={report.id} value={report.id}>
                  {report.title} • {new Date(report.created_at).toLocaleDateString()}
                </option>
              ))}
            </Select>
            <label className="form-field">
              <span className="form-field__label">Attachment (optional)</span>
              <input
                type="file"
                name={attachmentRegister.name}
                ref={attachmentRegister.ref}
                onChange={(event) => {
                  attachmentRegister.onChange(event);
                  const file = event.target.files?.[0];
                  setValue("attachment", file);
                }}
                onBlur={(event) => {
                  attachmentRegister.onBlur(event);
                  if (!event.target.files || event.target.files.length === 0) {
                    setValue("attachment", undefined);
                  }
                }}
                className="form-field__input"
              />
              {errors.attachment ? <span className="form-field__error">{errors.attachment.message}</span> : null}
            </label>
            <TextArea
              label="Prompt for AI assistant"
              rows={4}
              placeholder="Ask the assistant to summarise the prescription, highlight key medications, or explain terminology."
              {...register("prompt")}
              error={errors.prompt?.message}
            />
            <div className="flex-between">
              <ErrorAlert message={error} />
              <ErrorAlert message={deleteError} />
              <Button type="submit" disabled={analysisMutation.isPending}>
                Submit for analysis
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {canRequest && !aiEnabled ? (
        <Card title="AI assistant unavailable" className="section-gap">
          <p className="empty-state">
            The AI assistant is currently disabled. Add your Gemini API key in the backend `.env` file to enable this feature.
          </p>
        </Card>
      ) : null}

      <div className="stack-lg section-gap">
        {insights.length === 0 ? (
          <Card>
            <p className="empty-state">AI insights will appear once analyses are requested.</p>
          </Card>
        ) : (
          insights.map((insight) => {
            const statusClass =
              insight.status === "COMPLETED"
                ? "badge badge--success"
                : insight.status === "FAILED"
                  ? "badge badge--danger"
                  : "badge badge--pending";
            return (
              <Card key={insight.id} title={insight.prompt.slice(0, 60)}>
                <div className="flex-between">
                  <span className={statusClass}>{insight.status}</span>
                  <span className="topbar__subtitle">{new Date(insight.created_at).toLocaleString()}</span>
                </div>
                <div className="button-group" style={{ justifyContent: "flex-end", marginTop: "8px" }}>
                  <Button
                    variant="ghost"
                    onClick={() => deleteInsightMutation.mutate(insight.id)}
                    disabled={deleteInsightMutation.isPending}
                  >
                    Delete
                  </Button>
                </div>
                {insight.summary ? (
                  <div
                    className="ai-summary"
                    style={{ marginTop: "16px" }}
                    dangerouslySetInnerHTML={{ __html: insight.summary }}
                  />
                ) : insight.error_message ? (
                  <p className="alert alert--error" style={{ marginTop: "16px" }}>
                    Error: {insight.error_message}
                  </p>
                ) : (
                  <p className="topbar__subtitle" style={{ marginTop: "16px" }}>
                    Processing...
                  </p>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

