/**
 * Configuración de Firebase
 * 
 * Este archivo inicializa Firebase con las credenciales del proyecto.
 * Las credenciales se obtienen de las variables de entorno (.env)
 */

import { initializeApp, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  initializeAuth,
  Auth 
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Interfaz para la configuración de Firebase
interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

// Obtener configuración desde variables de entorno
const firebaseConfig: FirebaseConfig = {
  apiKey: Constants.expoConfig?.extra?.firebaseApiKey || '',
  authDomain: Constants.expoConfig?.extra?.firebaseAuthDomain || '',
  projectId: Constants.expoConfig?.extra?.firebaseProjectId || '',
  storageBucket: Constants.expoConfig?.extra?.firebaseStorageBucket || '',
  messagingSenderId: Constants.expoConfig?.extra?.firebaseMessagingSenderId || '',
  appId: Constants.expoConfig?.extra?.firebaseAppId || '',
};

// Validar que todas las configuraciones estén presentes
const validateFirebaseConfig = (): boolean => {
  const requiredKeys: (keyof FirebaseConfig)[] = [
    'apiKey',
    'authDomain',
    'projectId',
    'storageBucket',
    'messagingSenderId',
    'appId'
  ];

  const missingKeys = requiredKeys.filter(key => !firebaseConfig[key]);

  if (missingKeys.length > 0) {
    console.error('❌ Firebase configuration error: Missing keys:', missingKeys);
    console.error('📝 Please check your .env file and app.config.js');
    return false;
  }

  return true;
};

// Inicializar Firebase solo si la configuración es válida
let app: FirebaseApp | null = null;
let auth: Auth | null = null;

try {
  if (validateFirebaseConfig()) {
    // Inicializar Firebase
    app = initializeApp(firebaseConfig);
    
    // Inicializar Auth
    // En web, usar getAuth() directamente
    // En native, usar initializeAuth con AsyncStorage
    if (Platform.OS === 'web') {
      auth = getAuth(app);
    } else {
      // Para React Native, necesitamos importar dinámicamente
      const { getReactNativePersistence } = require('firebase/auth');
      auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
      });
    }
    
    console.log('✅ Firebase initialized successfully');
    console.log('📱 Project ID:', firebaseConfig.projectId);
    console.log('🌐 Platform:', Platform.OS);
  } else {
    console.warn('⚠️  Firebase not initialized - configuration invalid');
  }
} catch (error) {
  console.error('❌ Error initializing Firebase:', error);
}

// Exportar instancias
export { app as firebaseApp, auth as firebaseAuth };
export default firebaseConfig;
