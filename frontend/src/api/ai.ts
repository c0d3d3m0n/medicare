import api from "./client";
import type { AIInsight, PaginatedResponse } from "../types/api";

export interface AIAnalysisPayload {
  report?: number;
  patient: number;
  prompt: string;
  attachment?: File;
}

export const requestAnalysis = async (payload: AIAnalysisPayload) => {
  const formData = new FormData();
  formData.append("patient", String(payload.patient));
  formData.append("prompt", payload.prompt);
  if (payload.report) {
    formData.append("report", String(payload.report));
  }
  if (payload.attachment) {
    formData.append("attachment", payload.attachment);
  }
  const { data } = await api.post<AIInsight>("/ai/analyze/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const fetchAIInsights = async () => {
  const { data } = await api.get<PaginatedResponse<AIInsight>>("/ai/insights/");
  return data;
};

export const fetchAIStatus = async () => {
  const { data } = await api.get<{ enabled: boolean }>("/ai/status/");
  return data;
};

export const deleteAIInsight = async (id: number) => {
  await api.delete(`/ai/insights/${id}/`);
};

