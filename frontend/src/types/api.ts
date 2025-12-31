export type UserRole = "PATIENT" | "DOCTOR" | "LAB_TECH" | "ADMIN";

export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: UserRole;
  phone_number?: string;
  date_of_birth?: string;
  patient_profile?: {
    medical_history?: string;
    primary_doctor?: number;
  };
  doctor_profile?: {
    specialization?: string;
    bio?: string;
    consultation_duration?: number;
  };
  lab_profile?: {
    lab_name?: string;
  };
  admin_profile?: {
    title?: string;
  };
}

export interface Appointment {
  id: number;
  patient: number;
  patient_name: string;
  doctor: number;
  doctor_name: string;
  scheduled_time: string;
  duration_minutes: number;
  status: string;
  reason?: string;
  notes?: string;
  notes_entries: Array<{
    id: number;
    author: number;
    author_name: string;
    content: string;
    created_at: string;
  }>;
}

export interface MedicalReport {
  id: number;
  patient: number;
  patient_name: string;
  uploaded_by: number;
  uploaded_by_name: string;
  overseeing_doctor?: number;
  overseeing_doctor_name?: string;
  appointment?: number;
  title: string;
  description?: string;
  report_type: string;
  file: string;
  file_size: number;
  verified_by_doctor: boolean;
  ai_summary?: string;
  created_at: string;
}

export interface AIInsight {
  id: number;
  patient: number;
  patient_name: string;
  report?: number;
  prompt: string;
  summary?: string;
  recommendations?: string;
  status: string;
  error_message?: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface SystemOverview {
  users: {
    total: number;
    patients: number;
    doctors: number;
    lab_techs: number;
    admins: number;
  };
  appointments: {
    total: number;
    upcoming: number;
  };
  reports: {
    total: number;
    verified: number;
  };
  ai_insights: {
    total: number;
    completed: number;
  };
}

export interface AuditLog {
  id: number;
  action: string;
  performed_by: number | null;
  performed_by_detail?: User | null;
  target_model: string;
  target_reference: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface PatientSummary {
  id: number;
  full_name: string;
  email: string;
}

