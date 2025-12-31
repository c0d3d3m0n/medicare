import { useQuery } from "@tanstack/react-query";
import { fetchAuditLogs } from "../../api/admin";
import { PageHeader } from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import { useAuth } from "../../hooks/useAuth";

export const AuditLogsPage: React.FC = () => {
  const { user } = useAuth();
  const logsQuery = useQuery({
    queryKey: ["audit-logs"],
    queryFn: () => fetchAuditLogs({ page: "1" }),
    enabled: user?.role === "ADMIN",
  });

  if (user?.role !== "ADMIN") {
    return (
      <div>
        <PageHeader title="Audit Logs" description="Compliance trail of critical actions across the platform." />
        <Card className="section-gap">
          <p className="empty-state">Audit logs are restricted to administrators.</p>
        </Card>
      </div>
    );
  }

  const logs = logsQuery.data?.results ?? [];

  return (
    <div>
      <PageHeader title="Audit Logs" description="Compliance trail of critical actions across the platform." />
      <div className="stack-lg section-gap">
        {logs.length === 0 ? (
          <Card>
            <p className="empty-state">No audit entries recorded yet.</p>
          </Card>
        ) : (
          logs.map((log) => (
            <Card key={log.id}>
              <div className="flex-between">
                <div>
                  <p className="list-card__title">{log.action}</p>
                  <p className="list-card__meta">
                    {log.target_model} • Ref: {log.target_reference || "n/a"}
                  </p>
                </div>
                <p className="topbar__subtitle">{new Date(log.created_at).toLocaleString()}</p>
              </div>
              {log.metadata && Object.keys(log.metadata).length > 0 ? (
                <pre className="ai-summary" style={{ marginTop: "16px", maxHeight: "220px", overflow: "auto" }}>
                  {JSON.stringify(log.metadata, null, 2)}
                </pre>
              ) : null}
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

