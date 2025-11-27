/**
 * Contexto de Autenticación
 * 
 * Proveedor global para gestionar el estado de autenticación en toda la aplicación
 * 
 * Flujo de autenticación:
 * 1. Usuario hace login con Google
 * 2. Se obtiene Firebase ID Token
 * 3. Se envía al backend que valida y retorna JWT
 * 4. Se guarda JWT del backend y datos del usuario
 * 5. El usuario está autenticado en la app
 */

import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { Platform } from 'react-native';
import { User } from '@/types';
import { GoogleAuthProvider, signInWithPopup, signInWithCredential } from 'firebase/auth';
import { firebaseAuth } from '@/config/firebase.config';
import * as Google from 'expo-auth-session/providers/google';
import { GOOGLE_CONFIG } from '@/config/google.config';
import { 
  signOutFirebase,
  subscribeToAuthChanges 
} from '@/services/firebaseAuthService';
import {
  loginWithFirebase,
  clearAuthData,
  getUserData,
  getBackendToken,
  getCurrentUser
} from '@/services/apiService';

// ============================================
// TIPOS
// ============================================

interface AuthContextData {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// ============================================
// CONTEXTO
// ============================================

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

// ============================================
// PROVIDER
// ============================================

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  console.log('🌐 Platform:', Platform.OS);

  // Configurar expo-auth-session para Google OAuth (funciona en builds nativos)
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: GOOGLE_CONFIG.webClientId,
    iosClientId: GOOGLE_CONFIG.iosClientId,
    androidClientId: GOOGLE_CONFIG.androidClientId,
  });

  // Derivar estado de autenticación
  const isAuthenticated = user !== null;

  /**
   * Inicializar: Verificar si hay sesión guardada
   */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log('🔄 Initializing auth...');

        // Verificar si hay un token del backend guardado
        const token = await getBackendToken();

        if (token) {
          console.log('🔑 Token found, loading user data...');
          
          // Intentar obtener datos del usuario guardados
          let userData = await getUserData();

          // Si no hay datos guardados, obtener del backend
          if (!userData) {
            console.log('📡 Fetching user from backend...');
            userData = await getCurrentUser();
          }

          setUser(userData);
          console.log('✅ User authenticated:', userData.email);
        } else {
          console.log('ℹ️  No session found');
        }
      } catch (err: any) {
        console.error('❌ Error initializing auth:', err);
        // Si hay error, limpiar datos por seguridad
        await clearAuthData();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Suscribirse a cambios en Firebase Auth
    const unsubscribe = subscribeToAuthChanges(async (firebaseUser) => {
      console.log('🔥 Firebase auth state changed:', firebaseUser?.email || 'null');
      
      // Solo limpiar si Firebase reporta no usuario Y además no hay token del backend
      // Esto permite autenticación por email/password sin Firebase
      if (!firebaseUser) {
        const backendToken = await getBackendToken();
        if (!backendToken) {
          console.log('🧹 No Firebase user and no backend token, clearing session');
          setUser(null);
          await clearAuthData();
        } else {
          console.log('✅ No Firebase user but backend token exists, keeping session');
        }
      }
    });

    // Cleanup
    return () => {
      unsubscribe();
    };
  }, []);

  /**
   * Manejar respuesta de OAuth en móvil (expo-auth-session)
   */
  useEffect(() => {
    if (response?.type === 'success' && response.params.id_token) {
      const handleOAuthSuccess = async () => {
        try {
          console.log('✅ OAuth success, processing token...');
          const { id_token } = response.params;

          // Crear credencial de Google con el ID token
          const credential = GoogleAuthProvider.credential(id_token);
          
          // Autenticar en Firebase
          if (!firebaseAuth) {
            throw new Error('Firebase Auth not initialized');
          }
          const userCredential = await signInWithCredential(firebaseAuth, credential);
          const firebaseUser = userCredential.user;

          console.log('👤 Firebase user:', firebaseUser.email);

          // Obtener Firebase ID Token
          const firebaseIdToken = await firebaseUser.getIdToken();

          // Autenticar en backend
          const { user: backendUser } = await loginWithFirebase(
            firebaseIdToken,
            firebaseUser.email || '',
            firebaseUser.displayName || 'Usuario'
          );

          setUser(backendUser);
          console.log('🎉 OAuth login completed successfully!');
        } catch (error) {
          console.error('❌ OAuth processing error:', error);
          setError('Error al procesar autenticación de Google');
        }
      };

      handleOAuthSuccess();
    } else if (response?.type === 'error') {
      console.error('❌ OAuth error:', response.error);
      setError('Error en autenticación de Google');
    } else if (response?.type === 'dismiss') {
      console.log('ℹ️ OAuth dismissed by user');
    }
  }, [response]);

  /**
   * Iniciar sesión con Google
   * 
   * Flujo completo:
   * WEB: Usa Firebase popup directamente
   * NATIVE: Usa expo-auth-session con OAuth
   * 
   * 1. Autenticar con Google/Firebase
   * 2. Obtener Firebase ID Token
   * 3. Enviar al backend
   * 4. Recibir JWT del backend
   * 5. Guardar usuario en estado
   */
  const signInWithGoogle = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🚀 Starting Google Sign-In flow...');
      console.log('🌐 Platform:', Platform.OS);

      let firebaseUser;

      // ============================================
      // PLATAFORMA WEB: Usar Firebase Popup
      // ============================================
      if (Platform.OS === 'web') {
        console.log('🌐 Using Firebase popup for web...');
        
        if (!firebaseAuth) {
          throw new Error('Firebase Auth not initialized');
        }

        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(firebaseAuth, provider);
        firebaseUser = userCredential.user;

        console.log('✅ Firebase popup authentication successful');
      
      // Para web, completar el flujo inmediatamente
      console.log('👤 User:', firebaseUser.email);
      console.log('👤 Display Name from Google:', firebaseUser.displayName);

      // Obtener Firebase ID Token
      const firebaseIdToken = await firebaseUser.getIdToken();

      // Enviar Firebase ID Token al backend
      console.log('📡 Authenticating with backend...');
      
      const { user: backendUser } = await loginWithFirebase(
        firebaseIdToken,
        firebaseUser.email || '',
        firebaseUser.displayName || 'Usuario'
      );

      console.log('✅ Backend authentication successful');
      setUser(backendUser);
      console.log('🎉 Login completed successfully!');
      } 
      // ============================================
      // PLATAFORMA NATIVA: Usar expo-auth-session
      // ============================================
      else {
        console.log('📱 Native platform detected');
        
        if (!request) {
          throw new Error('OAuth request not ready. Please try again.');
        }

        console.log('🔐 Prompting Google OAuth...');
        // El resultado se maneja en el useEffect de response
        await promptAsync();
        // No hacer nada más aquí, el useEffect manejará el resto
        console.log('⏳ Waiting for OAuth response...');
      }
      
    } catch (err: any) {
      console.error('❌ Login error:', err);
      setError(err.message || 'Error al iniciar sesión');
      
      // Limpiar en caso de error
      await clearAuthData();
      setUser(null);
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Iniciar sesión con Email y Password
   * 
   * Flujo directo al backend:
   * 1. Enviar credenciales al backend
   * 2. Recibir JWT del backend
   * 3. Guardar usuario en estado
   * 
   * Este método funciona en todas las plataformas (web, iOS, Android)
   * sin necesidad de OAuth o builds nativos.
   */
  const signInWithEmail = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('📧 Starting email/password sign-in...');
      console.log('📧 Email:', email);

      // Importar la función login desde apiService
      const { login } = await import('@/services/apiService');

      // Enviar credenciales al backend
      console.log('📡 Authenticating with backend...');
      const { user: backendUser, token } = await login(email, password);

      console.log('✅ Backend authentication successful');
      console.log('👤 User:', backendUser.email);

      // Actualizar estado
      setUser(backendUser);
      console.log('🎉 Login completed successfully!');
      
    } catch (err: any) {
      console.error('❌ Email login error:', err);
      setError(err.message || 'Error al iniciar sesión con email');
      
      // Limpiar en caso de error
      await clearAuthData();
      setUser(null);
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Cerrar sesión
   * 
   * Limpia tanto Firebase como backend
   */
  const signOut = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('👋 Signing out...');

      // Cerrar sesión en Firebase
      await signOutFirebase();

      // Limpiar datos locales
      await clearAuthData();

      // Limpiar estado
      setUser(null);

      console.log('✅ Sign out successful');
      
    } catch (err: any) {
      console.error('❌ Sign out error:', err);
      setError(err.message || 'Error al cerrar sesión');
      
      // Forzar limpieza aunque haya error
      await clearAuthData();
      setUser(null);
      
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Refrescar datos del usuario desde el backend
   */
  const refreshUser = async (): Promise<void> => {
    try {
      if (!isAuthenticated) {
        console.warn('⚠️  Cannot refresh user: not authenticated');
        return;
      }

      console.log('🔄 Refreshing user data...');
      const userData = await getCurrentUser();
      setUser(userData);
      console.log('✅ User data refreshed');
      
    } catch (err: any) {
      console.error('❌ Error refreshing user:', err);
      setError(err.message || 'Error al actualizar usuario');
      throw err;
    }
  };

  // Valor del contexto
  const value: AuthContextData = {
    user,
    isLoading,
    isAuthenticated,
    error,
    signInWithGoogle,
    signInWithEmail,
    signOut,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// ============================================
// HOOK
// ============================================

/**
 * Hook para usar el contexto de autenticación
 * 
 * @example
 * const { user, signInWithGoogle, signOut } = useAuth();
 */
export const useAuth = (): AuthContextData => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};

export default AuthContext;
