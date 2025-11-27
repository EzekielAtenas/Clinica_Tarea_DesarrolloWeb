/**
 * Configuración de la API
 * 
 * Centraliza la URL base de la API y otras configuraciones relacionadas
 */

import Constants from 'expo-constants';

export const API_CONFIG = {
  baseURL: Constants.expoConfig?.extra?.apiUrl || 'http://localhost:8000',
  timeout: 15000, // 15 segundos
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};

// Endpoints de la API
export const API_ENDPOINTS = {
  // Auth
  AUTH_LOGIN: '/api/v1/auth/login',
  AUTH_REGISTER: '/api/v1/auth/register',
  AUTH_FIREBASE_LOGIN: '/api/v1/auth/firebase-login', // Nuevo endpoint para Firebase
  AUTH_ME: '/api/v1/auth/me',
  
  // Appointments
  APPOINTMENTS: '/api/v1/appointments',
  APPOINTMENTS_BY_ID: (id: number) => `/api/v1/appointments/${id}`,
  
  // Doctors
  DOCTORS: '/api/v1/doctors',
  DOCTORS_BY_ID: (id: number) => `/api/v1/doctors/${id}`,
  
  // Specialties
  SPECIALTIES: '/api/v1/specialties',
  SPECIALTIES_BY_ID: (id: number) => `/api/v1/specialties/${id}`,
  
  // Users
  USERS: '/api/v1/users',
  USERS_BY_ID: (id: number) => `/api/v1/users/${id}`,
};

console.log('🌐 API URL:', API_CONFIG.baseURL);
