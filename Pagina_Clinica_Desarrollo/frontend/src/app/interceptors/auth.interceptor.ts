import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private router: Router) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Obtener token de localStorage
    const token = localStorage.getItem('access_token');
    
    // Clonar request y agregar token si existe
    if (token && !request.headers.has('Authorization')) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('🔐 Token agregado a la petición:', request.url);
    }

    // Continuar con la petición
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Token inválido o expirado
          console.error('❌ Error 401: Token inválido o expirado');
          localStorage.removeItem('access_token');
          localStorage.removeItem('current_user');
          this.router.navigate(['/login']);
        } else if (error.status === 403) {
          // Sin permisos
          console.error('❌ Error 403: Sin permisos para esta operación');
        } else if (error.status === 0) {
          // Error de red
          console.error('❌ Error de red: No se puede conectar con el backend');
        }
        
        return throwError(() => error);
      })
    );
  }
}
