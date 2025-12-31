import api from "./client";
import type { PatientSummary, User } from "../types/api";

export const fetchDoctors = async () => {
  const { data } = await api.get<User[]>("/accounts/directory/doctors/");
  return data;
};

export const fetchPatientsDirectory = async () => {
  const { data } = await api.get<PatientSummary[]>("/accounts/directory/patients/");
  return data;
};

