import { useQuery } from "@tanstack/react-query";
import { fetchMyPatients } from "../../api/appointments";
import { useAuth } from "../../hooks/useAuth";
import { PageHeader } from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";

export const PatientsPage: React.FC = () => {
  const { user } = useAuth();
  const isDoctor = user?.role === "DOCTOR";

  const patientsQuery = useQuery({
    queryKey: ["my-patients"],
    queryFn: fetchMyPatients,
    enabled: isDoctor,
  });

  const patients = patientsQuery.data ?? [];

  return (
    <div>
      <PageHeader title="My Patients" description="Overview of patients linked to your care." />
      {isDoctor ? (
        <div className="stack-lg section-gap">
          {patients.length === 0 ? (
            <Card>
              <p className="empty-state">Patients appear here once appointments are scheduled.</p>
            </Card>
          ) : (
            patients.map((patient) => (
              <Card key={patient.id}>
                <div className="flex-between">
                  <div>
                    <p className="list-card__title">{patient.name}</p>
                    <p className="list-card__meta">Patient ID: {patient.id}</p>
                    {patient.email ? <p className="list-card__meta">{patient.email}</p> : null}
                    {patient.phone_number ? <p className="list-card__meta">{patient.phone_number}</p> : null}
                  </div>
                  <p className="topbar__subtitle">
                    Last visit: {patient.last_visit ? new Date(patient.last_visit).toLocaleString() : "Not recorded"}
                  </p>
                </div>
              </Card>
            ))
          )}
        </div>
      ) : (
        <Card className="section-gap">
          <p className="empty-state">Patient directory is only available to doctors.</p>
        </Card>
      )}
    </div>
  );
};

