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

@Injectable({
  providedIn: 'root'
})
export class BackendSpecialtiesService {
  private apiUrl = `${environment.apiUrl}/api/v1/specialties`;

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
   * Listar todas las especialidades
   */
  getSpecialties(): Observable<Specialty[]> {
    console.log('📡 Obteniendo especialidades desde backend...');
    return this.http.get<Specialty[]>(this.apiUrl, { 
      headers: this.getHeaders() 
    }).pipe(
      tap(specialties => {
        console.log('✅ Especialidades obtenidas:', specialties.length);
      }),
      catchError(error => {
        console.error('❌ Error al obtener especialidades:', error);
        throw error;
      })
    );
  }

  /**
   * Obtener una especialidad por ID
   */
  getSpecialty(id: number): Observable<Specialty> {
    console.log('📡 Obteniendo especialidad ID:', id);
    return this.http.get<Specialty>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      tap(specialty => {
        console.log('✅ Especialidad obtenida:', specialty);
      }),
      catchError(error => {
        console.error('❌ Error al obtener especialidad:', error);
        throw error;
      })
    );
  }

  /**
   * Crear una nueva especialidad
   */
  createSpecialty(specialtyData: { name: string; description: string }): Observable<Specialty> {
    console.log('📡 Creando nueva especialidad:', specialtyData);
    return this.http.post<Specialty>(this.apiUrl, specialtyData, {
      headers: this.getHeaders()
    }).pipe(
      tap(specialty => {
        console.log('✅ Especialidad creada:', specialty);
      }),
      catchError(error => {
        console.error('❌ Error al crear especialidad:', error);
        throw error;
      })
    );
  }
}
