/**
 * Layout de Tabs (Pantallas principales autenticadas)
 * 
 * Protege las rutas y redirige si no está autenticado
 */

import React, { useEffect } from 'react';
import { Redirect, Tabs } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function TabsLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  // Mientras carga, mostrar spinner
  if (isLoading) {
    return <LoadingSpinner message="Verificando sesión..." />;
  }

  // Si no está autenticado, redirigir al login
  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  // Usuario autenticado: mostrar tabs
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          display: 'none', // Ocultamos tabs por ahora (solo tenemos home)
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
