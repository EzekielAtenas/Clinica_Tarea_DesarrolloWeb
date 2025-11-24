import { Injectable } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError, debounceTime, first, switchMap } from 'rxjs/operators';
import { BackendAuthService } from '../services/backend-auth.service';

@Injectable({
  providedIn: 'root'
})
export class RutAsyncValidator {
  constructor(private authService: BackendAuthService) {}

  /**
   * Validador asíncrono para verificar si el RUT ya está registrado
   */
  existsValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null); // No validar si está vacío
      }

      // Normalizar el RUT (remover puntos y guiones)
      const rut = control.value.replace(/[.-]/g, '').toUpperCase();

      return of(null).pipe(
        debounceTime(500), // Esperar 500ms antes de validar
        switchMap(() =>
          this.authService.checkRutExists(rut).pipe(
            map((exists: boolean) => {
              return exists ? { rutAlreadyExists: { value: control.value } } : null;
            }),
            catchError(() => of(null)) // En caso de error, no validar
          )
        ),
        first()
      );
    };
  }
}
