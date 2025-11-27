/**
 * Pantalla Home - Lista de Citas
 * 
 * Muestra todas las citas médicas del usuario
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Alert, Platform, ScrollView } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { getAppointments, getErrorMessage } from '@/services/apiService';
import { getHealthNews } from '@/services/newsService';
import { Appointment, HealthNews } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import AppointmentCard from '@/components/AppointmentCard';
import NewsCard from '@/components/NewsCard';

const HomeScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [healthNews, setHealthNews] = useState<HealthNews[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Cargar citas y noticias desde la API
   */
  const loadAppointments = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      // Cargar citas y noticias en paralelo
      const [appointmentsData, newsData] = await Promise.all([
        getAppointments(),
        getHealthNews(),
      ]);
      
      setAppointments(appointmentsData);
      setHealthNews(newsData);
    } catch (err: any) {
      console.error('Error loading data:', err);
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  /**
   * Cargar citas cuando la pantalla está en foco
   * Esto recarga las citas cuando vuelves desde crear/editar
   */
  useFocusEffect(
    useCallback(() => {
      loadAppointments();
    }, [loadAppointments])
  );

  /**
   * Manejar pull-to-refresh
   */
  const handleRefresh = () => {
    loadAppointments(true);
  };

  /**
   * Navegar a detalle de cita
   */
  const handleAppointmentPress = (appointmentId: number) => {
    router.push(`/appointment/${appointmentId}`);
  };

  /**
   * Navegar a crear nueva cita
   */
  const handleCreateAppointment = () => {
    router.push('/appointment/create');
  };

  /**
   * Cerrar sesión
   */
  const handleSignOut = () => {
    // En web, usar window.confirm; en nativo usar Alert.alert
    if (Platform.OS === 'web') {
      const confirmed = (global as any).confirm('¿Estás seguro que deseas cerrar sesión?');
      if (confirmed) {
        signOut()
          .then(() => router.replace('/login'))
          .catch((error) => console.error('Sign out error:', error));
      }
    } else {
      Alert.alert(
        'Cerrar sesión',
        '¿Estás seguro que deseas salir?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Salir',
            style: 'destructive',
            onPress: async () => {
              try {
                await signOut();
                router.replace('/login');
              } catch (error) {
                console.error('Sign out error:', error);
              }
            },
          },
        ]
      );
    }
  };

  /**
   * Renderizar item de la lista
   */
  const renderAppointmentItem = ({ item }: { item: Appointment }) => (
    <AppointmentCard
      appointment={item}
      onPress={() => handleAppointmentPress(item.id)}
    />
  );

  /**
   * Renderizar lista vacía
   */
  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📅</Text>
      <Text style={styles.emptyTitle}>No tienes citas agendadas</Text>
      <Text style={styles.emptyText}>
        Presiona el botón "+" para agendar tu primera cita
      </Text>
    </View>
  );

  /**
   * Renderizar header de la lista
   */
  const renderHeader = () => (
    <>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola, {user?.name || 'Usuario'} 👋</Text>
          <Text style={styles.subtitle}>Tus citas médicas</Text>
        </View>
        <TouchableOpacity onPress={handleSignOut} style={styles.signOutButton}>
          <Text style={styles.signOutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      {/* Sección de Noticias de Salud */}
      {healthNews.length > 0 && (
        <View style={styles.newsSection}>
          <Text style={styles.sectionTitle}>📰 Noticias de Salud</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.newsScroll}
          >
            {healthNews.slice(0, 5).map((news, index) => (
              <View key={index} style={styles.newsCardContainer}>
                <NewsCard news={news} />
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Título de sección de citas */}
      <Text style={styles.sectionTitle}>📅 Mis Citas</Text>
    </>
  );

  // Estados de carga y error
  if (isLoading) {
    return <LoadingSpinner message="Cargando citas..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={() => loadAppointments()} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={appointments}
        renderItem={renderAppointmentItem}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyList}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#007AFF"
          />
        }
        contentContainerStyle={appointments.length === 0 ? styles.emptyList : styles.list}
      />

      {/* Botón flotante para crear cita */}
      <TouchableOpacity style={styles.fab} onPress={handleCreateAppointment}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#757575',
  },
  signOutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  signOutText: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '600',
  },
  list: {
    paddingBottom: 80,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 24,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  fabIcon: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  newsSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 12,
  },
  newsScroll: {
    paddingLeft: 16,
  },
  newsCardContainer: {
    width: 320,
    marginRight: 8,
  },
});

export default HomeScreen;
