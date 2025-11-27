/**
 * Pantalla de Crear Cita
 * 
 * Formulario para crear una nueva cita médica
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { getDoctors, getSpecialties, createAppointment, getErrorMessage } from '@/services/apiService';
import { Doctor, Specialty, CreateAppointmentData } from '@/types';
import { format } from 'date-fns';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';
import Button from '@/components/Button';

const CreateAppointmentScreen: React.FC = () => {
  // Estados del formulario
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<number | null>(null);
  const [date, setDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [time, setTime] = useState<string>('09:00');
  const [notes, setNotes] = useState<string>('');

  // Estados de carga
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Cargar doctores y especialidades al montar
   */
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [doctorsData, specialtiesData] = await Promise.all([
          getDoctors(),
          getSpecialties(),
        ]);

        setDoctors(doctorsData.filter(d => d.is_active));
        setSpecialties(specialtiesData.filter(s => s.is_active));
      } catch (err: any) {
        console.error('Error loading data:', err);
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  /**
   * Filtrar doctores por especialidad seleccionada
   */
  const filteredDoctors = selectedSpecialtyId
    ? doctors.filter(d => d.specialty_id === selectedSpecialtyId)
    : doctors;

  /**
   * Validar formulario
   */
  const validateForm = (): boolean => {
    if (!selectedDoctorId) {
      Alert.alert('Error', 'Por favor selecciona un doctor');
      return false;
    }

    if (!date) {
      Alert.alert('Error', 'Por favor selecciona una fecha');
      return false;
    }

    if (!time) {
      Alert.alert('Error', 'Por favor selecciona una hora');
      return false;
    }

    return true;
  };

  /**
   * Crear cita
   */
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      const appointmentData: CreateAppointmentData = {
        doctor_id: selectedDoctorId!,
        date,
        time,
        notes: notes.trim() || undefined,
      };

      await createAppointment(appointmentData);

      // En web, usar window.alert; en nativo usar Alert.alert
      if (Platform.OS === 'web') {
        (global as any).alert('Cita creada correctamente');
        router.push('/(tabs)');
      } else {
        Alert.alert(
          'Éxito',
          'Cita creada correctamente',
          [
            {
              text: 'OK',
              onPress: () => router.push('/(tabs)'),
            },
          ]
        );
      }
    } catch (err: any) {
      console.error('Error creating appointment:', err);
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Estados de carga y error
  if (isLoading) {
    return <LoadingSpinner message="Cargando formulario..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={() => router.back()} retryText="Volver" />;
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Nueva Cita</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.form}>
        {/* Seleccionar Especialidad */}
        <View style={styles.field}>
          <Text style={styles.label}>Especialidad (Opcional)</Text>
          <View style={styles.chipContainer}>
            <TouchableOpacity
              style={[
                styles.chip,
                selectedSpecialtyId === null && styles.chipSelected,
              ]}
              onPress={() => {
                setSelectedSpecialtyId(null);
                setSelectedDoctorId(null);
              }}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedSpecialtyId === null && styles.chipTextSelected,
                ]}
              >
                Todas
              </Text>
            </TouchableOpacity>
            {specialties.map((specialty) => (
              <TouchableOpacity
                key={specialty.id}
                style={[
                  styles.chip,
                  selectedSpecialtyId === specialty.id && styles.chipSelected,
                ]}
                onPress={() => {
                  setSelectedSpecialtyId(specialty.id);
                  setSelectedDoctorId(null);
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedSpecialtyId === specialty.id && styles.chipTextSelected,
                  ]}
                >
                  {specialty.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Seleccionar Doctor */}
        <View style={styles.field}>
          <Text style={styles.label}>Doctor *</Text>
          {filteredDoctors.length === 0 ? (
            <Text style={styles.emptyText}>
              No hay doctores disponibles para esta especialidad
            </Text>
          ) : (
            filteredDoctors.map((doctor) => (
              <TouchableOpacity
                key={doctor.id}
                style={[
                  styles.doctorCard,
                  selectedDoctorId === doctor.id && styles.doctorCardSelected,
                ]}
                onPress={() => setSelectedDoctorId(doctor.id)}
              >
                <View>
                  <Text style={styles.doctorName}>Dr. {doctor.name}</Text>
                  <Text style={styles.doctorSpecialty}>{doctor.specialty_name}</Text>
                </View>
                {selectedDoctorId === doctor.id && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Fecha */}
        <View style={styles.field}>
          <Text style={styles.label}>Fecha *</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9E9E9E"
          />
          <Text style={styles.hint}>Formato: YYYY-MM-DD (ej: 2024-12-25)</Text>
        </View>

        {/* Hora */}
        <View style={styles.field}>
          <Text style={styles.label}>Hora *</Text>
          <TextInput
            style={styles.input}
            value={time}
            onChangeText={setTime}
            placeholder="HH:MM"
            placeholderTextColor="#9E9E9E"
          />
          <Text style={styles.hint}>Formato: HH:MM (ej: 09:30)</Text>
        </View>

        {/* Notas */}
        <View style={styles.field}>
          <Text style={styles.label}>Notas (Opcional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Agrega notas o comentarios adicionales..."
            placeholderTextColor="#9E9E9E"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Botón de submit */}
        <Button
          title="Crear Cita"
          onPress={handleSubmit}
          loading={isSubmitting}
          disabled={isSubmitting || !selectedDoctorId}
          style={styles.submitButton}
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
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  form: {
    padding: 16,
  },
  field: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#212121',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  hint: {
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 4,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  chipText: {
    fontSize: 14,
    color: '#424242',
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  doctorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  doctorCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#E3F2FD',
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  doctorSpecialty: {
    fontSize: 14,
    color: '#757575',
  },
  checkmark: {
    fontSize: 24,
    color: '#007AFF',
  },
  emptyText: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    padding: 20,
  },
  submitButton: {
    marginTop: 16,
    marginBottom: 32,
  },
});

export default CreateAppointmentScreen;
