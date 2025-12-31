import api from "./client";
import type { Appointment, PaginatedResponse } from "../types/api";

export interface AppointmentPayload {
  doctor: number;
  scheduled_time: string;
  duration_minutes?: number;
  reason?: string;
  patient?: number;
}

export const fetchAppointments = async (params?: Record<string, string>) => {
  const { data } = await api.get<PaginatedResponse<Appointment>>("/appointments/", { params });
  return data;
};

export const createAppointment = async (payload: AppointmentPayload) => {
  const { data } = await api.post<Appointment>("/appointments/", payload);
  return data;
};

export const updateAppointment = async (id: number, payload: Partial<AppointmentPayload> & { status?: string }) => {
  const { data } = await api.patch<Appointment>(`/appointments/${id}/`, payload);
  return data;
};

export const cancelAppointment = async (id: number) => {
  await api.delete(`/appointments/${id}/`);
};

export const addAppointmentNote = async (id: number, content: string) => {
  const { data } = await api.post<Appointment>(`/appointments/${id}/add_note/`, { content });
  return data;
};

export const fetchMyPatients = async () => {
  const { data } = await api.get<Array<{ id: number; name: string; email: string; phone_number: string; last_visit: string }>>(
    "/appointments/my_patients/",
  );
  return data;
};

