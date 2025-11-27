/**
 * Pantalla de Login
 * 
 * Permite al usuario iniciar sesión con Google o Email/Password
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/Button';
import LoadingSpinner from '@/components/LoadingSpinner';

const LoginScreen: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, isLoading } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'google' | 'email'>('email'); // Default to email for mobile
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login'); // Login o registro
  
  // Estados para email/password
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [rut, setRut] = useState('');

  const handleGoogleSignIn = async () => {
    try {
      setIsSigningIn(true);
      await signInWithGoogle();
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('Login error:', error);
      
      const errorMessage = Platform.OS === 'web' 
        ? error.message
        : 'Google Sign-In solo está disponible en la versión web. Por favor usa Email/Password.';
      
      if (Platform.OS === 'web') {
        Alert.alert('Error al iniciar sesión', errorMessage);
      } else {
        Alert.alert(
          'Google Sign-In no disponible',
          errorMessage,
          [
            { text: 'Usar Email', onPress: () => setLoginMethod('email') },
            { text: 'OK', style: 'cancel' }
          ]
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleEmailSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    try {
      setIsSigningIn(true);
      await signInWithEmail(email, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert(
        'Error al iniciar sesión',
        error.message || 'Email o contraseña incorrectos'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleRegister = async () => {
    // Validaciones
    if (!name || !email || !rut || !password || !confirmPassword) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    try {
      setIsSigningIn(true);
      
      // Importar función de registro
      const { register } = await import('@/services/apiService');
      
      // Registrar usuario
      await register({
        name,
        email,
        rut,
        password,
        role: 'patient' // Por defecto todos son pacientes
      });

      Alert.alert(
        'Registro exitoso',
        'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.',
        [{ text: 'OK', onPress: () => setAuthMode('login') }]
      );
      
      // Limpiar campos
      setName('');
      setEmail('');
      setRut('');
      setPassword('');
      setConfirmPassword('');
      
    } catch (error: any) {
      console.error('Register error:', error);
      Alert.alert(
        'Error al registrar',
        error.response?.data?.detail || error.message || 'No se pudo crear la cuenta'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Verificando sesión..." />;
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        {/* Logo y título */}
        <View style={styles.header}>
          <Text style={styles.icon}>🏥</Text>
          <Text style={styles.title}>Clínica Citas Médicas</Text>
          <Text style={styles.subtitle}>
            Gestiona tus citas médicas de forma fácil y segura
          </Text>
        </View>

        {/* Selector de modo: Login o Registro */}
        <View style={styles.modeSelector}>
          <TouchableOpacity
            style={[styles.modeButton, authMode === 'login' && styles.modeButtonActive]}
            onPress={() => setAuthMode('login')}
          >
            <Text style={[styles.modeButtonText, authMode === 'login' && styles.modeButtonTextActive]}>
              Iniciar Sesión
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeButton, authMode === 'register' && styles.modeButtonActive]}
            onPress={() => setAuthMode('register')}
          >
            <Text style={[styles.modeButtonText, authMode === 'register' && styles.modeButtonTextActive]}>
              Registrarse
            </Text>
          </TouchableOpacity>
        </View>

        {/* Selector de método (solo en login) */}
        {authMode === 'login' && (
          <View style={styles.methodSelector}>
            <TouchableOpacity
              style={[styles.methodButton, loginMethod === 'email' && styles.methodButtonActive]}
              onPress={() => setLoginMethod('email')}
            >
              <Text style={[styles.methodButtonText, loginMethod === 'email' && styles.methodButtonTextActive]}>
                Email/Password
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.methodButton, loginMethod === 'google' && styles.methodButtonActive]}
              onPress={() => setLoginMethod('google')}
            >
              <Text style={[styles.methodButtonText, loginMethod === 'google' && styles.methodButtonTextActive]}>
                Google
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Formulario según modo seleccionado */}
        <View style={styles.formContainer}>
          {authMode === 'register' ? (
            // FORMULARIO DE REGISTRO
            <>
              <TextInput
                style={styles.input}
                placeholder="Nombre completo"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                editable={!isSigningIn}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSigningIn}
              />
              <TextInput
                style={styles.input}
                placeholder="RUT (ej: 12345678-9)"
                value={rut}
                onChangeText={setRut}
                autoCapitalize="none"
                editable={!isSigningIn}
              />
              <TextInput
                style={styles.input}
                placeholder="Contraseña (mínimo 6 caracteres)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSigningIn}
              />
              <TextInput
                style={styles.input}
                placeholder="Confirmar contraseña"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSigningIn}
              />
              <Button
                title="Crear Cuenta"
                onPress={handleRegister}
                loading={isSigningIn}
                disabled={isSigningIn}
              />
            </>
          ) : loginMethod === 'email' ? (
            // FORMULARIO DE LOGIN EMAIL
            <>
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSigningIn}
              />
              <TextInput
                style={styles.input}
                placeholder="Contraseña"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSigningIn}
              />
              <Button
                title="Iniciar Sesión"
                onPress={handleEmailSignIn}
                loading={isSigningIn}
                disabled={isSigningIn}
              />
              <Text style={styles.testInfoText}>
                💡 Credenciales de prueba:{'\n'}
                Email: test@example.com{'\n'}
                Password: test123
              </Text>
            </>
          ) : (
            // FORMULARIO DE LOGIN GOOGLE
            <>
              <Button
                title="Continuar con Google"
                onPress={handleGoogleSignIn}
                loading={isSigningIn}
                disabled={isSigningIn}
                style={styles.googleButton}
              />
              {Platform.OS !== 'web' && (
                <Text style={styles.warningText}>
                  ℹ️ Google Sign-In funciona en build nativo (EAS Build). {'\n'}
                  En Expo Go tiene limitaciones. Usa Email/Password para testing.
                </Text>
              )}
            </>
          )}
        </View>

        <Text style={styles.infoText}>
          Al continuar, aceptas nuestros términos y condiciones
        </Text>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Versión 1.0.0</Text>
          <Text style={styles.footerText}>Desarrollo Web y Móvil</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 32,
  },
  icon: {
    fontSize: 80,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 24,
  },
  modeSelector: {
    flexDirection: 'row',
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: '#4CAF50',
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
  },
  modeButtonTextActive: {
    color: '#FFFFFF',
  },
  methodSelector: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  methodButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  methodButtonActive: {
    backgroundColor: '#007AFF',
  },
  methodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#757575',
  },
  methodButtonTextActive: {
    color: '#FFFFFF',
  },
  formContainer: {
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  googleButton: {
    marginBottom: 12,
  },
  warningText: {
    fontSize: 13,
    color: '#FF9800',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  testInfoText: {
    fontSize: 13,
    color: '#2196F3',
    textAlign: 'center',
    marginTop: 16,
    padding: 12,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    lineHeight: 20,
  },
  infoText: {
    fontSize: 12,
    color: '#9E9E9E',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 18,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#BDBDBD',
    marginBottom: 4,
  },
});

export default LoginScreen;
