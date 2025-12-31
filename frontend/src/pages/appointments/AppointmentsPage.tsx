import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { addAppointmentNote, cancelAppointment, createAppointment, fetchAppointments, updateAppointment } from "../../api/appointments";
import { fetchDoctors } from "../../api/directory";
import { useAuth } from "../../hooks/useAuth";
import { PageHeader } from "../../components/ui/PageHeader";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { TextArea } from "../../components/ui/TextArea";
import { Select } from "../../components/ui/Select";
import { Card } from "../../components/ui/Card";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import type { Appointment } from "../../types/api";

const appointmentSchema = z.object({
  doctor: z.string().min(1, "Select a doctor"),
  scheduled_time: z.string().min(1, "Provide a time"),
  reason: z.string().optional(),
});

type AppointmentFormValues = z.infer<typeof appointmentSchema>;

export const AppointmentsPage: React.FC = () => {
  const { user } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noteContent, setNoteContent] = useState<string>("");
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AppointmentFormValues>({ resolver: zodResolver(appointmentSchema) });

  const appointmentsQuery = useQuery({
    queryKey: ["appointments", "list"],
    queryFn: () => fetchAppointments({ page: "1" }),
  });

  const doctorsQuery = useQuery({
    queryKey: ["directory", "doctors"],
    queryFn: fetchDoctors,
    enabled: user?.role === "PATIENT",
  });

  const createMutation = useMutation({
    mutationFn: createAppointment,
    onSuccess: () => {
      reset();
      setFormOpen(false);
      appointmentsQuery.refetch();
    },
    onError: (err: unknown) => setError(err instanceof Error ? err.message : "Unable to create appointment."),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => updateAppointment(id, { status }),
    onSuccess: () => {
      appointmentsQuery.refetch();
    },
  });

  const cancelMutation = useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      appointmentsQuery.refetch();
    },
  });

  const noteMutation = useMutation({
    mutationFn: ({ id, content }: { id: number; content: string }) => addAppointmentNote(id, content),
    onSuccess: () => {
      setNoteContent("");
      setSelectedAppointment(null);
      appointmentsQuery.refetch();
    },
  });

  const appointments = appointmentsQuery.data?.results ?? [];
  const isPatient = user?.role === "PATIENT";
  const isDoctor = user?.role === "DOCTOR";
  const isAdmin = user?.role === "ADMIN";

  const sortedAppointments = useMemo(
    () =>
      [...appointments].sort(
        (a, b) => new Date(a.scheduled_time).getTime() - new Date(b.scheduled_time).getTime(),
      ),
    [appointments],
  );

  const onSubmit = (values: AppointmentFormValues) => {
    setError(null);
    createMutation.mutate({
      doctor: Number(values.doctor),
      scheduled_time: new Date(values.scheduled_time).toISOString(),
      reason: values.reason,
    });
  };

  const renderActions = (appointment: Appointment) => {
    const actions: React.ReactNode[] = [];

    if (isDoctor || isAdmin) {
      actions.push(
        <Button
          key="complete"
          variant="secondary"
          onClick={() => updateStatusMutation.mutate({ id: appointment.id, status: "COMPLETED" })}
        >
          Mark Complete
        </Button>,
      );
      actions.push(
        <Button
          key="cancel"
          variant="ghost"
          onClick={() => cancelMutation.mutate(appointment.id)}
        >
          Cancel
        </Button>,
      );
      actions.push(
        <Button
          key="note"
          variant="ghost"
          onClick={() => setSelectedAppointment(appointment)}
        >
          Add Note
        </Button>,
      );
    } else if (isPatient && appointment.status !== "CANCELLED") {
      actions.push(
        <Button key="cancel" variant="ghost" onClick={() => cancelMutation.mutate(appointment.id)}>
          Cancel
        </Button>,
      );
    }

    return <div className="button-group">{actions}</div>;
  };

  return (
    <div>
      <PageHeader
        title="Appointments"
        description="View and manage appointment scheduling."
        action={
          isPatient ? (
            <Button onClick={() => setFormOpen((prev) => !prev)}>
              {formOpen ? "Close" : "Book Appointment"}
            </Button>
          ) : null
        }
      />

      {isPatient ? (
        <Card className="section-gap" title="Your Patient ID">
          <p className="topbar__subtitle">Share this ID when needed for reports or other services.</p>
          <p className="list-card__title" style={{ marginTop: "8px" }}>
            {user?.id}
          </p>
        </Card>
      ) : null}

      {formOpen && (
        <Card title="Book a new appointment">
          <form className="form-grid form-grid--two" onSubmit={handleSubmit(onSubmit)}>
            <Select label="Select Doctor" {...register("doctor")} error={errors.doctor?.message}>
              <option value="">Choose a doctor</option>
              {doctorsQuery.data?.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.first_name} {doctor.last_name} ({doctor.doctor_profile?.specialization ?? "General"})
                </option>
              ))}
            </Select>
            <Input
              label="Appointment Time"
              type="datetime-local"
              {...register("scheduled_time")}
              error={errors.scheduled_time?.message}
            />
            <TextArea
              className="form-grid__full"
              rows={3}
              label="Reason (optional)"
              {...register("reason")}
              error={errors.reason?.message}
            />
            <div className="flex-between" style={{ gridColumn: "1 / -1" }}>
              <ErrorAlert message={error} />
              <Button type="submit" disabled={createMutation.isPending}>
                Confirm booking
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="stack-lg section-gap">
        {sortedAppointments.length === 0 ? (
          <Card>
            <p className="empty-state">No appointments scheduled yet.</p>
          </Card>
        ) : (
          sortedAppointments.map((appointment) => (
            <Card key={appointment.id}>
              <div className="flex-between">
                <div>
                  <p className="list-card__title">{isPatient ? appointment.doctor_name : appointment.patient_name}</p>
                  <p className="list-card__meta">
                    {new Date(appointment.scheduled_time).toLocaleString()} • {appointment.status.toLowerCase()}
                  </p>
                  {appointment.reason ? <p className="list-card__excerpt">{appointment.reason}</p> : null}
                </div>
                {renderActions(appointment)}
              </div>
              {appointment.notes_entries.length > 0 ? (
                <div className="appointment-note" style={{ marginTop: "16px" }}>
                  <p className="topbar__subtitle" style={{ fontWeight: 600 }}>
                    Notes
                  </p>
                  <ul className="list-reset stack-sm" style={{ marginTop: "8px" }}>
                    {appointment.notes_entries.map((note) => (
                      <li key={note.id}>
                        <span className="font-medium">{note.author_name}</span>: {note.content}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Card>
          ))
        )}
      </div>

      {selectedAppointment ? (
        <Card title={`Add note for ${selectedAppointment.patient_name}`} className="section-gap">
          <div className="stack-md">
            <TextArea
              label="Note"
              value={noteContent}
              onChange={(event) => setNoteContent(event.target.value)}
              rows={3}
            />
            <div className="button-group">
              <Button
                onClick={() => {
                  if (noteContent.trim()) {
                    noteMutation.mutate({ id: selectedAppointment.id, content: noteContent });
                  }
                }}
              >
                Save note
              </Button>
              <Button variant="ghost" onClick={() => setSelectedAppointment(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
};

