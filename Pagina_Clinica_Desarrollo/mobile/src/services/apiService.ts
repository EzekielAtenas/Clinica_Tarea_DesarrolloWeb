/**
 * Servicio de API REST
 * 
 * Cliente HTTP centralizado para comunicarse con el backend FastAPI
 * Maneja automáticamente:
 * - Headers de autenticación (JWT)
 * - Interceptores de request/response
 * - Manejo de errores
 * - Refresh de tokens
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS } from '@/config/api.config';
import { 
  AuthResponse, 
  User, 
  Appointment, 
  Doctor, 
  Specialty,
  CreateAppointmentData,
  UpdateAppointmentData,
  FirebaseLoginRequest
} from '@/types';

// Keys para almacenamiento seguro
const STORAGE_KEYS = {
  BACKEND_JWT: 'backend_jwt_token',
  FIREBASE_ID_TOKEN: 'firebase_id_token',
  USER_DATA: 'user_data',
};

/**
 * Crear instancia de axios con configuración base
 */
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_CONFIG.baseURL,
    timeout: API_CONFIG.timeout,
    headers: API_CONFIG.headers,
  });

  // Interceptor de Request: Agregar JWT token si existe
  client.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      try {
        // Obtener el JWT del backend desde almacenamiento seguro
        const token = await AsyncStorage.getItem(STORAGE_KEYS.BACKEND_JWT);
        
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log(`🔑 Token found and added to request`);
        } else {
          console.log(`⚠️  No token found in storage`);
        }

        console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      } catch (error) {
        console.error('❌ Error in request interceptor:', error);
        return config;
      }
    },
    (error) => {
      console.error('❌ Request interceptor error:', error);
      return Promise.reject(error);
    }
  );

  // Interceptor de Response: Manejo centralizado de errores
  client.interceptors.response.use(
    (response) => {
      console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status}`);
      return response;
    },
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      console.error(`❌ ${error.config?.method?.toUpperCase()} ${error.config?.url} - ${error.response?.status}`);

      // Si es error 401 (no autorizado), limpiar tokens
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        
        console.warn('⚠️  Token expired or invalid - clearing session');
        await clearAuthData();
        
        // Aquí podrías redirigir al login si usas navegación
        // navigation.navigate('login');
      }

      return Promise.reject(error);
    }
  );

  return client;
};

// Instancia global del cliente API
const apiClient = createApiClient();

// ============================================
// STORAGE HELPERS
// ============================================

/**
 * Guardar el JWT del backend
 */
export const saveBackendToken = async (token: string): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.BACKEND_JWT, token);
};

/**
 * Obtener el JWT del backend
 */
export const getBackendToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem(STORAGE_KEYS.BACKEND_JWT);
};

/**
 * Guardar el Firebase ID Token
 */
export const saveFirebaseToken = async (token: string): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.FIREBASE_ID_TOKEN, token);
};

/**
 * Guardar datos del usuario
 */
export const saveUserData = async (user: User): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
};

/**
 * Obtener datos del usuario guardados
 */
export const getUserData = async (): Promise<User | null> => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
  return data ? JSON.parse(data) : null;
};

/**
 * Limpiar todos los datos de autenticación
 */
export const clearAuthData = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.BACKEND_JWT);
  } catch (error) {
    // Ignore errors if item doesn't exist
  }
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.FIREBASE_ID_TOKEN);
  } catch (error) {
    // Ignore errors if item doesn't exist
  }
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
  } catch (error) {
    // Ignore errors if item doesn't exist
  }
  console.log('🧹 Auth data cleared');
};

// ============================================
// AUTH ENDPOINTS
// ============================================

/**
 * Registrar nuevo usuario
 */
export const register = async (userData: {
  name: string;
  email: string;
  rut: string;
  password: string;
  role: 'patient' | 'admin';
}): Promise<User> => {
  console.log('📝 Registering new user...');
  
  const response = await apiClient.post<User>(
    API_ENDPOINTS.AUTH_REGISTER,
    userData
  );

  console.log('✅ User registered successfully:', response.data.email);
  return response.data;
};

/**
 * Login con Email y Password
 * 
 * Autenticación tradicional directamente al backend
 */
export const login = async (
  email: string,
  password: string
): Promise<{ user: User; token: string }> => {
  console.log('📧 Starting email login...');
  
  const payload = {
    email,
    password,
  };

  const response = await apiClient.post<AuthResponse>(
    API_ENDPOINTS.AUTH_LOGIN,
    payload
  );

  const backendToken = response.data.access_token;
  console.log('✅ Received token from backend:', backendToken ? 'Token exists' : 'No token');

  // Guardar token del backend
  await saveBackendToken(backendToken);
  console.log('💾 Token saved to storage');

  // Obtener datos del usuario
  const user = await getCurrentUser();
  console.log('👤 User data received:', user.email);

  // Guardar datos del usuario
  await saveUserData(user);
  console.log('💾 User data saved to storage');

  return { user, token: backendToken };
};

/**
 * Login con Firebase ID Token
 * 
 * Envía el Firebase ID Token al backend y recibe el JWT del backend
 */
export const loginWithFirebase = async (
  firebaseToken: string,
  email: string,
  name: string
): Promise<{ user: User; token: string }> => {
  const payload: FirebaseLoginRequest = {
    firebase_token: firebaseToken,
    email,
    name,
  };

  const response = await apiClient.post<AuthResponse>(
    API_ENDPOINTS.AUTH_FIREBASE_LOGIN,
    payload
  );

  const backendToken = response.data.access_token;

  // Guardar tokens
  await saveBackendToken(backendToken);
  await saveFirebaseToken(firebaseToken);

  // Obtener datos del usuario
  const user = await getCurrentUser();

  // Guardar datos del usuario
  await saveUserData(user);

  return { user, token: backendToken };
};

/**
 * Obtener datos del usuario actual
 */
export const getCurrentUser = async (): Promise<User> => {
  const response = await apiClient.get<User>(API_ENDPOINTS.AUTH_ME);
  return response.data;
};

// ============================================
// APPOINTMENTS ENDPOINTS
// ============================================

/**
 * Obtener todas las citas del usuario actual
 */
export const getAppointments = async (): Promise<Appointment[]> => {
  const response = await apiClient.get<Appointment[]>(API_ENDPOINTS.APPOINTMENTS);
  return response.data;
};

/**
 * Obtener una cita por ID
 */
export const getAppointmentById = async (id: number): Promise<Appointment> => {
  const response = await apiClient.get<Appointment>(
    API_ENDPOINTS.APPOINTMENTS_BY_ID(id)
  );
  return response.data;
};

/**
 * Crear una nueva cita
 */
export const createAppointment = async (
  data: CreateAppointmentData
): Promise<Appointment> => {
  const response = await apiClient.post<Appointment>(
    API_ENDPOINTS.APPOINTMENTS,
    data
  );
  return response.data;
};

/**
 * Actualizar una cita
 */
export const updateAppointment = async (
  id: number,
  data: UpdateAppointmentData
): Promise<Appointment> => {
  const response = await apiClient.put<Appointment>(
    API_ENDPOINTS.APPOINTMENTS_BY_ID(id),
    data
  );
  return response.data;
};

/**
 * Eliminar una cita
 */
export const deleteAppointment = async (id: number): Promise<void> => {
  await apiClient.delete(API_ENDPOINTS.APPOINTMENTS_BY_ID(id));
};

// ============================================
// DOCTORS ENDPOINTS
// ============================================

/**
 * Obtener todos los doctores
 */
export const getDoctors = async (): Promise<Doctor[]> => {
  const response = await apiClient.get<Doctor[]>(API_ENDPOINTS.DOCTORS);
  return response.data;
};

/**
 * Obtener un doctor por ID
 */
export const getDoctorById = async (id: number): Promise<Doctor> => {
  const response = await apiClient.get<Doctor>(API_ENDPOINTS.DOCTORS_BY_ID(id));
  return response.data;
};

// ============================================
// SPECIALTIES ENDPOINTS
// ============================================

/**
 * Obtener todas las especialidades
 */
export const getSpecialties = async (): Promise<Specialty[]> => {
  const response = await apiClient.get<Specialty[]>(API_ENDPOINTS.SPECIALTIES);
  return response.data;
};

/**
 * Obtener una especialidad por ID
 */
export const getSpecialtyById = async (id: number): Promise<Specialty> => {
  const response = await apiClient.get<Specialty>(
    API_ENDPOINTS.SPECIALTIES_BY_ID(id)
  );
  return response.data;
};

// ============================================
// ERROR HANDLING HELPER
// ============================================

/**
 * Extraer mensaje de error de respuesta axios
 */
export const getErrorMessage = (error: any): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ detail?: string; message?: string }>;
    
    // Intentar obtener mensaje del backend
    if (axiosError.response?.data?.detail) {
      return axiosError.response.data.detail;
    }
    
    if (axiosError.response?.data?.message) {
      return axiosError.response.data.message;
    }
    
    // Mensajes por código de estado
    if (axiosError.response?.status === 401) {
      return 'No autorizado. Por favor inicia sesión nuevamente.';
    }
    
    if (axiosError.response?.status === 404) {
      return 'Recurso no encontrado.';
    }
    
    if (axiosError.response?.status === 500) {
      return 'Error del servidor. Inténtalo más tarde.';
    }
    
    // Error de red
    if (axiosError.code === 'ECONNABORTED') {
      return 'Tiempo de espera agotado. Verifica tu conexión.';
    }
    
    if (axiosError.code === 'ERR_NETWORK') {
      return 'Error de red. Verifica tu conexión a internet.';
    }
  }
  
  return error?.message || 'Error desconocido';
};

export default apiClient;
