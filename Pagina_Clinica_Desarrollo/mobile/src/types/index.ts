/**
 * Tipos TypeScript para la aplicación
 * 
 * Define todas las interfaces y tipos utilizados en la aplicación
 */

// ============================================
// USER & AUTH TYPES
// ============================================

export enum UserRole {
  PATIENT = 'patient',
  DOCTOR = 'doctor',
  ADMIN = 'admin',
}

export interface User {
  id: number;
  name: string;
  rut: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface LoginCredentials {
  rut: string;
  password: string;
}

export interface RegisterData {
  name: string;
  rut: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface AuthTokens {
  firebaseIdToken: string;  // Token de Firebase
  backendJwt: string;        // Token JWT del backend
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface FirebaseLoginRequest {
  firebase_token: string;
  email: string;
  name: string;
}

// ============================================
// APPOINTMENT TYPES
// ============================================

export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export interface Appointment {
  id: number;
  patient_id: number;
  doctor_id: number;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes?: string;
  created_at: string;
  updated_at?: string;
  // Datos enriquecidos
  patient_name?: string;
  patient_rut?: string;
  patient_email?: string;
  doctor_name?: string;
  specialty?: string;
}

export interface CreateAppointmentData {
  doctor_id: number;
  date: string;
  time: string;
  notes?: string;
}

export interface UpdateAppointmentData {
  doctor_id?: number;
  date?: string;
  time?: string;
  status?: AppointmentStatus;
  notes?: string;
}

// ============================================
// DOCTOR TYPES
// ============================================

export interface Doctor {
  id: number;
  name: string;
  rut: string;
  specialty_id: number;
  is_active: boolean;
  created_at: string;
  specialty_name?: string;
}

export interface CreateDoctorData {
  name: string;
  rut: string;
  specialty_id: number;
}

// ============================================
// SPECIALTY TYPES
// ============================================

export interface Specialty {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
}

// ============================================
// HEALTH NEWS TYPES
// ============================================

export interface HealthNews {
  title: string;
  description: string;
  url: string;
  urlToImage?: string;
  publishedAt: string;
  source: {
    name: string;
  };
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiError {
  message: string;
  detail?: string;
  status?: number;
}

export interface MessageResponse {
  message: string;
}

// ============================================
// NAVIGATION TYPES
// ============================================

export type RootStackParamList = {
  '(tabs)': undefined;
  'login': undefined;
  'appointment/[id]': { id: number };
  'appointment/create': undefined;
  'appointment/edit': { id: number };
};
