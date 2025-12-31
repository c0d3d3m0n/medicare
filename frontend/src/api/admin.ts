import api from "./client";
import type { AuditLog, PaginatedResponse, SystemOverview, User } from "../types/api";

export const fetchSystemOverview = async () => {
  const { data } = await api.get<SystemOverview>("/admin/overview/");
  return data;
};

export const fetchAuditLogs = async (params?: Record<string, string>) => {
  const { data } = await api.get<PaginatedResponse<AuditLog>>("/admin/audit-logs/", { params });
  return data;
};

export const fetchUsers = async (params?: Record<string, string>) => {
  const { data } = await api.get<PaginatedResponse<User>>("/accounts/users/", { params });
  return data;
};

export interface CreateAdminPayload {
  username: string;
  email: string;
  password: string;
  confirm_password: string;
  first_name?: string;
  last_name?: string;
}

export const createAdmin = async (payload: CreateAdminPayload) => {
  const { data } = await api.post("/accounts/admin/create/", payload);
  return data;
};

