/**
 * Interfaz para un usuario del sistema.
 * Soporta tres roles: 'patient', 'admin', 'doctor'
 *
 * Nota: La seguridad real se garantiza en el backend.
 * En el frontend, estas interfaces son solo representaciones de datos.
 */
export interface User {
  id: number;
  name: string;
  rut: string;
  email: string;
  password?: string; // Nunca debería ser retornado por el backend
  role: 'patient' | 'admin' | 'doctor';
}

/**
 * Interfaz para una cita médica.
 * Contiene información del paciente, médico, especialidad y estado.
 */
export interface Appointment {
  id: number;
  patient_name: string;
  patient_rut?: string;
  specialty: string;
  doctor_name: string;
  doctor_rut?: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  isUpdating?: boolean; // Propiedad local para control de UI
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Interfaz para una especialidad médica.
 */
export interface Specialty {
  id: number;
  name: string;
  description?: string;
  createdAt?: string;
}

/**
 * Interfaz para un médico del sistema.
 */
export interface Doctor {
  id: number;
  name: string;
  rut: string;
  specialty: string;
  email?: string;
  createdAt?: string;
}

/**
 * Interfaz para noticias de salud obtenidas de API externa.
 */
export interface HealthNews {
  title: string;
  description: string;
  url: string;
  urlToImage: string;
  publishedAt: string;
  source: {
    name: string;
    id?: string;
  };
  author?: string;
  content?: string;
}

/**
 * Interfaz para información del clima (si es usado).
 */
export interface WeatherInfo {
  temperature: number;
  description: string;
  humidity: number;
  feels_like: number;
  city: string;
}
