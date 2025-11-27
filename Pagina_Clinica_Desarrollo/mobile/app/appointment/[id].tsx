/**
 * Pantalla de Detalle de Cita
 * 
 * Muestra información detallada de una cita médica
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { getAppointmentById, deleteAppointment, getErrorMessage } from '@/services/apiService';
import { Appointment, AppointmentStatus } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import Button from '@/components/Button';

const AppointmentDetailScreen: React.FC = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Cargar detalle de la cita
   */
  useEffect(() => {
    const loadAppointment = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getAppointmentById(Number(id));
        setAppointment(data);
      } catch (err: any) {
        console.error('Error loading appointment:', err);
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      loadAppointment();
    }
  }, [id]);

  /**
   * Eliminar cita
   */
  const handleDelete = () => {
    Alert.alert(
      'Eliminar cita',
      '¿Estás seguro que deseas eliminar esta cita?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsDeleting(true);
              await deleteAppointment(Number(id));
              Alert.alert('Éxito', 'Cita eliminada correctamente');
              router.back();
            } catch (err: any) {
              Alert.alert('Error', getErrorMessage(err));
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  /**
   * Ir a editar cita
   */
  const handleEdit = () => {
    router.push(`/appointment/edit?id=${id}`);
  };

  /**
   * Formatear fecha
   */
  const getFormattedDate = (date: string): string => {
    return format(new Date(date), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });
  };

  /**
   * Obtener color del estado
   */
  const getStatusColor = (status: AppointmentStatus): string => {
    switch (status) {
      case AppointmentStatus.CONFIRMED:
        return '#4CAF50';
      case AppointmentStatus.PENDING:
        return '#FF9800';
      case AppointmentStatus.CANCELLED:
        return '#F44336';
      case AppointmentStatus.COMPLETED:
        return '#9E9E9E';
      default:
        return '#757575';
    }
  };

  /**
   * Obtener texto del estado
   */
  const getStatusText = (status: AppointmentStatus): string => {
    switch (status) {
      case AppointmentStatus.CONFIRMED:
        return 'Confirmada';
      case AppointmentStatus.PENDING:
        return 'Pendiente';
      case AppointmentStatus.CANCELLED:
        return 'Cancelada';
      case AppointmentStatus.COMPLETED:
        return 'Completada';
      default:
        return status;
    }
  };

  // Estados de carga y error
  if (isLoading) {
    return <LoadingSpinner message="Cargando detalle..." />;
  }

  if (error || !appointment) {
    return <ErrorMessage message={error || 'Cita no encontrada'} onRetry={() => router.back()} retryText="Volver" />;
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header con estado */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
          <Text style={styles.statusText}>{getStatusText(appointment.status)}</Text>
        </View>
      </View>

      {/* Información principal */}
      <View style={styles.mainInfo}>
        <Text style={styles.date}>{getFormattedDate(appointment.date)}</Text>
        <Text style={styles.time}>🕐 {appointment.time}</Text>
      </View>

      {/* Información del doctor */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Doctor</Text>
        <View style={styles.card}>
          <Text style={styles.doctorName}>👨‍⚕️ Dr. {appointment.doctor_name}</Text>
          <Text style={styles.specialty}>{appointment.specialty}</Text>
        </View>
      </View>

      {/* Información del paciente */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Paciente</Text>
        <View style={styles.card}>
          <Text style={styles.infoLabel}>Nombre</Text>
          <Text style={styles.infoValue}>{appointment.patient_name}</Text>
          
          <Text style={styles.infoLabel}>RUT</Text>
          <Text style={styles.infoValue}>{appointment.patient_rut}</Text>
          
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{appointment.patient_email}</Text>
        </View>
      </View>

      {/* Notas */}
      {appointment.notes && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notas</Text>
          <View style={styles.card}>
            <Text style={styles.notes}>{appointment.notes}</Text>
          </View>
        </View>
      )}

      {/* Botones de acción */}
      <View style={styles.actions}>
        <Button
          title="Editar Cita"
          onPress={handleEdit}
          variant="secondary"
          style={styles.actionButton}
        />
        <Button
          title="Eliminar Cita"
          onPress={handleDelete}
          variant="danger"
          loading={isDeleting}
          disabled={isDeleting}
          style={styles.actionButton}
        />
      </View>
    </ScrollView>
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
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 28,
    color: '#007AFF',
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  mainInfo: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  date: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  time: {
    fontSize: 18,
    color: '#424242',
  },
  section: {
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#757575',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  doctorName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  specialty: {
    fontSize: 16,
    color: '#757575',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#757575',
    marginTop: 12,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#212121',
  },
  notes: {
    fontSize: 16,
    color: '#424242',
    lineHeight: 24,
  },
  actions: {
    padding: 16,
    paddingBottom: 32,
  },
  actionButton: {
    marginBottom: 12,
  },
});

export default AppointmentDetailScreen;
