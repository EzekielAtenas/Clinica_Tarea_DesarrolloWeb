/**
 * Servicio de autenticación con Firebase
 * 
 * Maneja la autenticación con Google usando Firebase Authentication
 */

import { 
  signInWithCredential, 
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { firebaseAuth } from '@/config/firebase.config';

/**
 * Iniciar sesión con Google
 * 
 * Esta función debe recibir el promptAsync desde el componente
 * porque useAuthRequest es un hook y solo puede usarse en componentes
 */
export const signInWithGoogle = async (
  promptAsync: () => Promise<any>
): Promise<{
  firebaseUser: FirebaseUser;
  firebaseIdToken: string;
}> => {
  try {
    if (!firebaseAuth) {
      throw new Error('Firebase Auth not initialized');
    }

    console.log('🔐 Starting Google Sign-In...');

    // Abrir el prompt de autenticación (recibido del componente)
    const result = await promptAsync();

    if (result?.type !== 'success') {
      throw new Error('Google Sign-In cancelled or failed');
    }

    // Obtener el ID Token de Google
    const { id_token } = result.params;

    if (!id_token) {
      throw new Error('No ID token received from Google');
    }

    console.log('✅ Google ID Token received');

    // Crear credencial de Firebase con el token de Google
    const credential = GoogleAuthProvider.credential(id_token);

    // Autenticar en Firebase
    const userCredential = await signInWithCredential(firebaseAuth, credential);
    const firebaseUser = userCredential.user;

    console.log('✅ Firebase authentication successful');
    console.log('👤 User:', firebaseUser.email);

    // Obtener el Firebase ID Token (este se envía al backend)
    const firebaseIdToken = await firebaseUser.getIdToken();

    return {
      firebaseUser,
      firebaseIdToken,
    };
  } catch (error: any) {
    console.error('❌ Google Sign-In error:', error);
    throw new Error(error.message || 'Error during Google Sign-In');
  }
};

/**
 * Cerrar sesión de Firebase
 */
export const signOutFirebase = async (): Promise<void> => {
  try {
    if (!firebaseAuth) {
      throw new Error('Firebase Auth not initialized');
    }

    await signOut(firebaseAuth);
    console.log('✅ Firebase sign out successful');
  } catch (error: any) {
    console.error('❌ Firebase sign out error:', error);
    throw error;
  }
};

/**
 * Obtener el usuario actual de Firebase
 */
export const getCurrentFirebaseUser = (): FirebaseUser | null => {
  if (!firebaseAuth) {
    return null;
  }
  return firebaseAuth.currentUser;
};

/**
 * Obtener el Firebase ID Token actual
 */
export const getFirebaseIdToken = async (): Promise<string | null> => {
  try {
    const user = getCurrentFirebaseUser();
    if (!user) {
      return null;
    }

    const token = await user.getIdToken(true); // true = force refresh
    return token;
  } catch (error) {
    console.error('❌ Error getting Firebase ID token:', error);
    return null;
  }
};

/**
 * Escuchar cambios en el estado de autenticación de Firebase
 */
export const subscribeToAuthChanges = (
  callback: (user: FirebaseUser | null) => void
): (() => void) => {
  if (!firebaseAuth) {
    console.warn('⚠️  Firebase Auth not initialized');
    return () => {};
  }

  return onAuthStateChanged(firebaseAuth, callback);
};

/**
 * Verificar si hay un usuario autenticado en Firebase
 */
export const isFirebaseAuthenticated = (): boolean => {
  return getCurrentFirebaseUser() !== null;
};
