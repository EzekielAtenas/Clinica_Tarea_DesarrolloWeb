/**
 * Componente Appointment Card
 * 
 * Tarjeta para mostrar información de una cita médica
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Appointment, AppointmentStatus } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface AppointmentCardProps {
  appointment: Appointment;
  onPress?: () => void;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({ appointment, onPress }) => {
  // Formatear fecha
  const formattedDate = format(new Date(appointment.date), 'dd MMM yyyy', { locale: es });
  
  // Color según estado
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

  // Texto del estado en español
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

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Header con fecha */}
      <View style={styles.header}>
        <Text style={styles.date}>📅 {formattedDate}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
          <Text style={styles.statusText}>{getStatusText(appointment.status)}</Text>
        </View>
      </View>

      {/* Hora */}
      <Text style={styles.time}>🕐 {appointment.time}</Text>

      {/* Doctor y especialidad */}
      <View style={styles.doctorInfo}>
        <Text style={styles.doctor}>👨‍⚕️ Dr. {appointment.doctor_name}</Text>
        <Text style={styles.specialty}>{appointment.specialty}</Text>
      </View>

      {/* Notas (si existen) */}
      {appointment.notes && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesLabel}>Notas:</Text>
          <Text style={styles.notes} numberOfLines={2}>{appointment.notes}</Text>
        </View>
      )}

      {/* Indicador de más información */}
      <Text style={styles.viewMore}>Ver detalles →</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  date: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  time: {
    fontSize: 15,
    color: '#424242',
    marginBottom: 8,
  },
  doctorInfo: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  doctor: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  specialty: {
    fontSize: 14,
    color: '#757575',
  },
  notesContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#757575',
    marginBottom: 4,
  },
  notes: {
    fontSize: 14,
    color: '#424242',
    lineHeight: 20,
  },
  viewMore: {
    marginTop: 12,
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
    textAlign: 'right',
  },
});

export default AppointmentCard;
