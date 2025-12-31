import api from "./client";
import type { MedicalReport, PaginatedResponse } from "../types/api";

export interface ReportPayload {
  patient: number;
  overseeing_doctor?: number;
  appointment?: number;
  title: string;
  description?: string;
  report_type: string;
  file: File;
}

export const fetchReports = async (params?: Record<string, string | number>) => {
  const { data } = await api.get<PaginatedResponse<MedicalReport>>("/records/reports/", { params });
  return data;
};

export const uploadReport = async (payload: ReportPayload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });
  const { data } = await api.post<MedicalReport>("/records/reports/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const verifyReport = async (id: number) => {
  const { data } = await api.post<MedicalReport>(`/records/reports/${id}/verify/`);
  return data;
};

