import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAppointments, fetchMyPatients } from "../../api/appointments";
import { fetchReports } from "../../api/reports";
import { fetchAIInsights } from "../../api/ai";
import { fetchSystemOverview } from "../../api/admin";
import { useAuth } from "../../hooks/useAuth";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatTile } from "../../components/ui/StatTile";
import { Button } from "../../components/ui/Button";
import type { Appointment, MedicalReport } from "../../types/api";

const getUpcomingAppointments = (appointments: Appointment[]) => {
  const now = new Date();
  return appointments
    .filter((appointment) => new Date(appointment.scheduled_time) >= now && appointment.status !== "CANCELLED")
    .sort((a, b) => new Date(a.scheduled_time).getTime() - new Date(b.scheduled_time).getTime())
    .slice(0, 3);
};

const getRecentReports = (reports: MedicalReport[]) =>
  reports
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 3);

const isSameDay = (dateInput: string) => {
  const target = new Date(dateInput);
  const today = new Date();
  return (
    target.getFullYear() === today.getFullYear() &&
    target.getMonth() === today.getMonth() &&
    target.getDate() === today.getDate()
  );
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const role = user?.role;
  const [showAdminAppointmentsModal, setShowAdminAppointmentsModal] = useState(false);

  const appointmentsQuery = useQuery({
    queryKey: ["appointments", "dashboard"],
    queryFn: () => fetchAppointments({ page: "1" }),
    enabled: Boolean(user),
  });

  const reportsQuery = useQuery({
    queryKey: ["reports", "dashboard"],
    queryFn: () => fetchReports({ page: "1" }),
    enabled: Boolean(user),
  });

  const aiInsightsQuery = useQuery({
    queryKey: ["ai-insights", "dashboard"],
    queryFn: fetchAIInsights,
    enabled: role === "PATIENT" || role === "DOCTOR" || role === "ADMIN",
  });

  const overviewQuery = useQuery({
    queryKey: ["admin-overview"],
    queryFn: fetchSystemOverview,
    enabled: role === "ADMIN",
  });

  const myPatientsQuery = useQuery({
    queryKey: ["my-patients"],
    queryFn: fetchMyPatients,
    enabled: role === "DOCTOR",
  });

  const appointments = appointmentsQuery.data?.results ?? [];
  const reports = useMemo(() => {
    if (!reportsQuery.data) return [];
    if (Array.isArray(reportsQuery.data)) return reportsQuery.data;
    return reportsQuery.data.results ?? [];
  }, [reportsQuery.data]);
  const insights = aiInsightsQuery.data?.results ?? [];
  const upcoming = useMemo(() => getUpcomingAppointments(appointments), [appointments]);
  const recentReports = useMemo(() => getRecentReports(reports), [reports]);
  const todaysAppointments = useMemo(
    () => appointments.filter((appointment) => isSameDay(appointment.scheduled_time) && appointment.status !== "CANCELLED"),
    [appointments],
  );
  const pendingReports = useMemo(() => reports.filter((report) => !report.verified_by_doctor), [reports]);
  const adminActiveAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.status === "CONFIRMED"),
    [appointments],
  );

  const renderPatientDashboard = () => (
    <div className="stack-lg">
      <div className="grid grid--cols-3">
        <StatTile label="Today's Appointments" value={todaysAppointments.length} helper="Scheduled for today" />
        <StatTile label="Upcoming Appointments" value={upcoming.length} helper="Next 7 days preview" />
        <StatTile label="AI Insights" value={insights.length} helper="Generated explanations" />
      </div>
      <div className="grid grid--cols-2">
        <Card title="Next Appointments">
          <ul className="list-reset stack-sm">
            {upcoming.length === 0 ? (
              <p className="empty-state">You have no upcoming appointments.</p>
            ) : (
              upcoming.map((appointment) => (
                <li key={appointment.id} className="list-card">
                  <p className="list-card__title">{appointment.doctor_name}</p>
                  <p className="list-card__meta">
                    {new Date(appointment.scheduled_time).toLocaleString()} • {appointment.status.toLowerCase()}
                  </p>
                  {appointment.reason ? <p className="list-card__excerpt">{appointment.reason}</p> : null}
                </li>
              ))
            )}
          </ul>
        </Card>
        <Card title="Recent Reports">
          <ul className="list-reset stack-sm">
            {recentReports.length === 0 ? (
              <p className="empty-state">No reports uploaded yet.</p>
            ) : (
              recentReports.map((report) => (
                <li key={report.id}>
                  <a
                    href={report.file}
                    target="_blank"
                    rel="noreferrer"
                    className="list-card list-card--link"
                  >
                    <p className="list-card__title">{report.title}</p>
                    <p className="list-card__meta">
                      {report.report_type} • Uploaded {new Date(report.created_at).toLocaleDateString()}
                    </p>
                    {report.ai_summary ? (
                      <p className="ai-summary">{report.ai_summary.slice(0, 160)}...</p>
                    ) : null}
                  </a>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>
    </div>
  );

  const renderDoctorDashboard = () => (
    <div className="stack-lg">
      <div className="grid grid--cols-3">
        <StatTile label="Today's Appointments" value={todaysAppointments.length} helper="Manage schedule in Appointments" />
        <StatTile label="Patients Under Care" value={myPatientsQuery.data?.length ?? 0} helper="Unique active patients" />
        <StatTile label="Pending Reports" value={pendingReports.length} helper="Needs verification" />
      </div>
      <div className="grid grid--cols-2">
        <Card title="Upcoming Schedule">
          <ul className="list-reset stack-sm">
            {upcoming.length === 0 ? (
              <p className="empty-state">No appointments scheduled yet.</p>
            ) : (
              upcoming.map((appointment) => (
                <li key={appointment.id} className="list-card">
                  <p className="list-card__title">{appointment.patient_name}</p>
                  <p className="list-card__meta">{new Date(appointment.scheduled_time).toLocaleString()}</p>
                  {appointment.reason ? <p className="list-card__excerpt">{appointment.reason}</p> : null}
                </li>
              ))
            )}
          </ul>
        </Card>
        <Card title="Patients Overview">
          <ul className="list-reset stack-sm">
            {myPatientsQuery.data && myPatientsQuery.data.length > 0 ? (
              myPatientsQuery.data.map((patient) => (
                <li key={patient.id} className="list-card">
                  <p className="list-card__title">{patient.name}</p>
                  <p className="list-card__meta">
                    Last visit: {patient.last_visit ? new Date(patient.last_visit).toLocaleDateString() : "N/A"}
                  </p>
                  {patient.email ? <p className="list-card__excerpt">{patient.email}</p> : null}
                </li>
              ))
            ) : (
              <p className="empty-state">Patient information will appear as appointments are booked.</p>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );

  const renderLabDashboard = () => (
    <div className="stack-lg">
      <div className="grid grid--cols-3">
        <StatTile label="Reports Uploaded" value={reports.length} helper="Track all submissions in Reports tab" />
        <StatTile
          label="Awaiting Doctor Review"
          value={reports.filter((report) => !report.verified_by_doctor).length}
          helper="Pending doctor verification"
        />
        <StatTile label="AI Summaries" value={reports.filter((report) => Boolean(report.ai_summary)).length} helper="AI ready for patients" />
      </div>
      <Card title="Recent Uploads">
        <ul className="list-reset stack-sm">
          {recentReports.length === 0 ? (
            <p className="empty-state">Upload reports to see them listed here.</p>
          ) : (
            recentReports.map((report) => (
              <li key={report.id}>
                <a
                  href={report.file}
                  target="_blank"
                  rel="noreferrer"
                  className="list-card list-card--link"
                >
                  <p className="list-card__title">{report.title}</p>
                  <p className="list-card__meta">
                    {report.patient_name} • {new Date(report.created_at).toLocaleString()}
                  </p>
                  {report.description ? <p className="list-card__excerpt">{report.description}</p> : null}
                </a>
              </li>
            ))
          )}
        </ul>
      </Card>
    </div>
  );

  const renderAdminDashboard = () => {
    const overview = overviewQuery.data;
    return (
      <div className="stack-lg">
        <div className="grid grid--cols-3">
          <StatTile label="Total Users" value={overview?.users.total ?? 0} helper="All roles combined" />
          <StatTile
            label="Active Appointments"
            value={overview?.appointments.upcoming ?? 0}
            helper="Confirmed schedule"
            onClick={() => {
              if (adminActiveAppointments.length > 0) {
                setShowAdminAppointmentsModal(true);
              }
            }}
          />
          <StatTile label="Reports Verified" value={overview?.reports.verified ?? 0} helper="Quality assurance" />
        </div>
        <Card title="User Distribution">
          <ul className="list-reset stack-sm">
            <li>Patients: {overview?.users.patients ?? 0}</li>
            <li>Doctors: {overview?.users.doctors ?? 0}</li>
            <li>Lab Technicians: {overview?.users.lab_techs ?? 0}</li>
            <li>Administrators: {overview?.users.admins ?? 0}</li>
          </ul>
        </Card>
      </div>
    );
  };

  let content: React.ReactNode = null;
  switch (role) {
    case "PATIENT":
      content = renderPatientDashboard();
      break;
    case "DOCTOR":
      content = renderDoctorDashboard();
      break;
    case "LAB_TECH":
      content = renderLabDashboard();
      break;
    case "ADMIN":
      content = renderAdminDashboard();
      break;
    default:
      content = <p className="empty-state">Your dashboard will appear once your role is assigned.</p>;
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Snapshot of the most important information for your role."
      />
      {content}
      {showAdminAppointmentsModal ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-card__header">
              <h3 className="modal-card__title">Active appointments</h3>
              <Button variant="ghost" onClick={() => setShowAdminAppointmentsModal(false)}>
                Close
              </Button>
            </div>
            {adminActiveAppointments.length === 0 ? (
              <p className="empty-state">No active appointments.</p>
            ) : (
              <ul className="modal-list">
                {adminActiveAppointments.slice(0, 6).map((appointment) => (
                  <li key={appointment.id} className="modal-list__item">
                    <p>
                      {appointment.patient_name} with {appointment.doctor_name}
                    </p>
                    <p>{new Date(appointment.scheduled_time).toLocaleString()}</p>
                    <p>Status: {appointment.status.toLowerCase()}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

