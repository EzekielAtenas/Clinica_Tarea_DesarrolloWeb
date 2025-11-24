import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface LoginResponse {
  access_token: string;
  token_type: string;
}

interface UserResponse {
  id: number;
  name: string;
  rut: string;
  email: string;
  role: 'patient' | 'admin' | 'doctor';
  is_active: boolean;
  created_at: string;
}

interface UserRegister {
  name: string;
  rut: string;
  email: string;
  password: string;
  role: 'patient' | 'admin' | 'doctor';
}

@Injectable({
  providedIn: 'root'
})
export class BackendAuthService {
  private apiUrl = `${environment.apiUrl}/api/v1/auth`;
  private currentUserSubject = new BehaviorSubject<UserResponse | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadStoredUser();
  }

  /**
   * Login con el backend FastAPI
   */
  login(rut: string, password: string): Observable<any> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, {
      rut,
      password
    }).pipe(
      tap(response => {
        // Guardar token en localStorage
        localStorage.setItem('access_token', response.access_token);
        console.log('✅ Token guardado:', response.access_token.substring(0, 20) + '...');
      }),
      catchError(error => {
        console.error('❌ Error en login:', error);
        throw error;
      })
    );
  }

  /**
   * Registro de nuevo usuario
   */
  register(userData: UserRegister): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiUrl}/register`, userData).pipe(
      tap(user => {
        console.log('✅ Usuario registrado:', user);
      }),
      catchError(error => {
        console.error('❌ Error en registro:', error);
        throw error;
      })
    );
  }

  /**
   * Obtener usuario actual del backend
   */
  getCurrentUser(): Observable<UserResponse> {
    const token = this.getToken();
    if (!token) {
      throw new Error('No hay token de autenticación');
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.get<UserResponse>(`${this.apiUrl}/me`, { headers }).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
        localStorage.setItem('current_user', JSON.stringify(user));
        console.log('✅ Usuario actual cargado:', user);
      }),
      catchError(error => {
        console.error('❌ Error al obtener usuario:', error);
        throw error;
      })
    );
  }

  /**
   * Cargar usuario almacenado localmente
   */
  private loadStoredUser(): void {
    const userStr = localStorage.getItem('current_user');
    const token = localStorage.getItem('access_token');
    
    if (userStr && token) {
      try {
        const user = JSON.parse(userStr);
        this.currentUserSubject.next(user);
        console.log('✅ Usuario cargado desde localStorage:', user, 'Role:', user.role);
      } catch (e) {
        console.error('❌ Error al parsear usuario:', e);
        this.logout();
      }
    } else {
      console.log('🔍 Sin usuario almacenado o token. userStr:', !!userStr, 'token:', !!token);
    }
  }

  /**
   * Cargar usuario actual desde el backend
   */
  private loadCurrentUser(): void {
    this.getCurrentUser().subscribe({
      next: (user) => console.log('✅ Usuario cargado desde backend:', user),
      error: (err) => console.error('❌ Error al cargar usuario:', err)
    });
  }

  /**
   * Cerrar sesión
   */
  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('current_user');
    this.currentUserSubject.next(null);
    console.log('✅ Sesión cerrada');
  }

  /**
   * Verificar si está autenticado
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    const hasToken = !!token;
    console.log('🔍 isAuthenticated:', hasToken);
    return hasToken;
  }

  /**
   * Verificar si es administrador
   */
  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    const isAdmin = user?.role === 'admin';
    console.log('🔍 isAdmin:', isAdmin);
    return isAdmin;
  }

  /**
   * Obtener token almacenado
   */
  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  /**
   * Obtener usuario actual (valor sincrónico)
   */
  getCurrentUserValue(): UserResponse | null {
    return this.currentUserSubject.value;
  }

  /**
   * Verificar si un RUT ya está registrado
   */
  checkRutExists(rut: string): Observable<boolean> {
    return this.http.get<{ exists: boolean }>(`${this.apiUrl}/check-rut/${rut}`).pipe(
      tap(response => {
        console.log('🔍 RUT existe:', response.exists);
      }),
      map(response => response.exists),
      catchError(error => {
        console.error('❌ Error al verificar RUT:', error);
        return of(false); // En caso de error, asumir que no existe
      })
    );
  }

  /**
   * Obtener lista de todos los usuarios (solo admins)
   */
  getAllUsers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.apiUrl}/users/all`).pipe(
      tap(users => {
        console.log('✅ Usuarios obtenidos:', users.length);
      }),
      catchError(error => {
        console.error('❌ Error al obtener usuarios:', error);
        throw error;
      })
    );
  }
}
