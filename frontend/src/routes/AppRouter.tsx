import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { ProtectedRoute } from "../components/routing/ProtectedRoute";
import { LoginPage } from "../pages/auth/LoginPage";
import { RegisterPage } from "../pages/auth/RegisterPage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { AppointmentsPage } from "../pages/appointments/AppointmentsPage";
import { ReportsPage } from "../pages/reports/ReportsPage";
import { AIInsightsPage } from "../pages/ai/AIInsightsPage";
import { PatientsPage } from "../pages/patients/PatientsPage";
import { AuditLogsPage } from "../pages/admin/AuditLogsPage";
import { UsersPage } from "../pages/admin/UsersPage";

export const AppRouter: React.FC = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="ai" element={<AIInsightsPage />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="admin/users" element={<UsersPage />} />
        <Route path="admin/audit-logs" element={<AuditLogsPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

