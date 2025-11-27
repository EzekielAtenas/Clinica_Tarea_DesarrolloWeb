import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface Specialty {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
}

interface Doctor {
  id: number;
  name: string;
  rut: string;
  specialty_id: number;
  email?: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
  specialty: Specialty;
}

@Injectable({
  providedIn: 'root'
})
export class BackendDoctorsService {
  private apiUrl = `${environment.apiUrl}/api/v1/doctors`;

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
   * Listar todos los doctores
   */
  getDoctors(specialtyId?: number): Observable<Doctor[]> {
    const url = specialtyId 
      ? `${this.apiUrl}?specialty_id=${specialtyId}`
      : this.apiUrl;
    
    console.log('📡 Obteniendo doctores desde backend...');
    return this.http.get<Doctor[]>(url, { headers: this.getHeaders() }).pipe(
      tap(doctors => {
        console.log('✅ Doctores obtenidos:', doctors.length);
      }),
      catchError(error => {
        console.error('❌ Error al obtener doctores:', error);
        throw error;
      })
    );
  }

  /**
   * Obtener un doctor por ID
   */
  getDoctor(id: number): Observable<Doctor> {
    console.log('📡 Obteniendo doctor ID:', id);
    return this.http.get<Doctor>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      tap(doctor => {
        console.log('✅ Doctor obtenido:', doctor);
      }),
      catchError(error => {
        console.error('❌ Error al obtener doctor:', error);
        throw error;
      })
    );
  }

  /**
   * Crear un nuevo doctor
   */
  createDoctor(doctorData: any): Observable<Doctor> {
    console.log('📡 Creando nuevo doctor...');
    return this.http.post<Doctor>(this.apiUrl, doctorData, {
      headers: this.getHeaders()
    }).pipe(
      tap(doctor => {
        console.log('✅ Doctor creado:', doctor);
      }),
      catchError(error => {
        console.error('❌ Error al crear doctor:', error);
        throw error;
      })
    );
  }

  /**
   * Convertir un paciente existente a doctor
   */
  convertPatientToDoctor(doctorData: any): Observable<Doctor> {
    console.log('📡 Convirtiendo paciente a doctor...');
    const data = {
      ...doctorData,
      convert_patient: true
    };
    return this.http.post<Doctor>(this.apiUrl, data, {
      headers: this.getHeaders()
    }).pipe(
      tap(doctor => {
        console.log('✅ Paciente convertido a doctor:', doctor);
      }),
      catchError(error => {
        console.error('❌ Error al convertir paciente a doctor:', error);
        throw error;
      })
    );
  }

  /**
   * Actualizar un doctor
   */
  updateDoctor(id: number, doctorData: any): Observable<Doctor> {
    console.log('📡 Actualizando doctor ID:', id);
    return this.http.put<Doctor>(`${this.apiUrl}/${id}`, doctorData, {
      headers: this.getHeaders()
    }).pipe(
      tap(doctor => {
        console.log('✅ Doctor actualizado:', doctor);
      }),
      catchError(error => {
        console.error('❌ Error al actualizar doctor:', error);
        throw error;
      })
    );
  }

  /**
   * Eliminar (desactivar) un doctor
   */
  deleteDoctor(id: number): Observable<any> {
    console.log('📡 Eliminando doctor ID:', id);
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      tap(() => {
        console.log('✅ Doctor eliminado');
      }),
      catchError(error => {
        console.error('❌ Error al eliminar doctor:', error);
        throw error;
      })
    );
  }

  /**
   * Eliminar un doctor por RUT
   */
  deleteDoctorByRut(rut: string): Observable<any> {
    console.log('📡 Eliminando doctor RUT:', rut);
    return this.http.delete(`${this.apiUrl}/rut/${rut}`, {
      headers: this.getHeaders()
    }).pipe(
      tap(() => {
        console.log('✅ Doctor eliminado');
      }),
      catchError(error => {
        console.error('❌ Error al eliminar doctor:', error);
        throw error;
      })
    );
  }
}
