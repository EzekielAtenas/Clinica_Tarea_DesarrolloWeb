import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface AppointmentCreate {
  doctor_id: number;
  date: string;  // YYYY-MM-DD
  time: string;  // HH:MM
  notes?: string;
}

interface AppointmentUpdate {
  doctor_id?: number;
  date?: string;
  time?: string;
  status?: 'confirmed' | 'cancelled' | 'completed' | 'pending';
  notes?: string;
}

interface AppointmentResponse {
  id: number;
  patient_id: number;
  doctor_id: number;
  date: string;
  time: string;
  status: 'confirmed' | 'cancelled' | 'completed' | 'pending';
  notes?: string;
  created_at: string;
  updated_at?: string;
  patient_name: string;
  patient_rut: string;
  patient_email: string;
  doctor_name: string;
  specialty: string;
}

@Injectable({
  providedIn: 'root'
})
export class BackendAppointmentsService {
  private apiUrl = `${environment.apiUrl}/api/v1/appointments`;

  constructor(private http: HttpClient) {}

  /**
   * Obtener headers con token JWT
   */
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  /**
   * Listar todas las citas del usuario actual
   */
  getAppointments(): Observable<AppointmentResponse[]> {
    console.log('📡 Obteniendo citas desde backend...');
    return this.http.get<AppointmentResponse[]>(this.apiUrl, { 
      headers: this.getHeaders() 
    }).pipe(
      tap(appointments => {
        console.log('✅ Citas obtenidas:', appointments.length);
      }),
      catchError(error => {
        console.error('❌ Error al obtener citas:', error);
        throw error;
      })
    );
  }

  /**
   * Obtener una cita por ID
   */
  getAppointment(id: number): Observable<AppointmentResponse> {
    console.log('📡 Obteniendo cita ID:', id);
    return this.http.get<AppointmentResponse>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      tap(appointment => {
        console.log('✅ Cita obtenida:', appointment);
      }),
      catchError(error => {
        console.error('❌ Error al obtener cita:', error);
        throw error;
      })
    );
  }

  /**
   * Crear nueva cita
   */
  createAppointment(appointment: AppointmentCreate): Observable<AppointmentResponse> {
    console.log('📡 Creando cita:', appointment);
    return this.http.post<AppointmentResponse>(this.apiUrl, appointment, {
      headers: this.getHeaders()
    }).pipe(
      tap(newAppointment => {
        console.log('✅ Cita creada:', newAppointment);
      }),
      catchError(error => {
        console.error('❌ Error al crear cita:', error);
        throw error;
      })
    );
  }

  /**
   * Actualizar cita
   */
  updateAppointment(id: number, appointment: AppointmentUpdate): Observable<AppointmentResponse> {
    console.log('📡 Actualizando cita ID:', id, appointment);
    return this.http.put<AppointmentResponse>(`${this.apiUrl}/${id}`, appointment, {
      headers: this.getHeaders()
    }).pipe(
      tap(updatedAppointment => {
        console.log('✅ Cita actualizada:', updatedAppointment);
      }),
      catchError(error => {
        console.error('❌ Error al actualizar cita:', error);
        throw error;
      })
    );
  }

  /**
   * Eliminar cita
   */
  deleteAppointment(id: number): Observable<any> {
    console.log('📡 Eliminando cita ID:', id);
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      tap(() => {
        console.log('✅ Cita eliminada:', id);
      }),
      catchError(error => {
        console.error('❌ Error al eliminar cita:', error);
        throw error;
      })
    );
  }
}
