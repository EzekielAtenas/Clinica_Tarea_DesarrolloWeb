/**
 * Configuración de Google Sign-In
 * 
 * Exporta los Client IDs necesarios para autenticación con Google
 */

import Constants from 'expo-constants';

export const GOOGLE_CONFIG = {
  webClientId: Constants.expoConfig?.extra?.googleWebClientId || '',
  iosClientId: Constants.expoConfig?.extra?.googleIosClientId || '',
  androidClientId: Constants.expoConfig?.extra?.googleAndroidClientId || '',
};

// Validar configuración
export const validateGoogleConfig = (): boolean => {
  if (!GOOGLE_CONFIG.webClientId) {
    console.error('❌ Google Web Client ID not configured');
    return false;
  }
  
  console.log('✅ Google Sign-In configured');
  return true;
};
