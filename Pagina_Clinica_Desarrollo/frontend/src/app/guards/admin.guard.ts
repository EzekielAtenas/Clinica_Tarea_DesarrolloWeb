import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { BackendAuthService } from '../services/backend-auth.service';

/**
 * AdminGuard: Protege rutas que solo pueden acceder administradores.
 *
 * Esta guardia verifica que:
 * 1. El usuario esté autenticado
 * 2. El usuario tenga rol 'admin'
 *
 * Si no se cumplen estas condiciones, redirige a /home o /login.
 *
 * Uso en routing:
 * ```
 * {
 *   path: 'admin',
 *   component: AdminComponent,
 *   canActivate: [AdminGuard]
 * }
 * ```
 *
 * Nota: La seguridad real se garantiza en el backend con validación de JWT.
 * Este guard es una capa adicional de seguridad en el frontend (UX).
 */
@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(
    private authService: BackendAuthService,
    private router: Router
  ) {}

  /**
   * Verifica si la ruta puede ser activada.
   *
   * @param route - Información de la ruta
   * @returns true si puede activarse, false en caso contrario
   */
  canActivate(route?: ActivatedRouteSnapshot): boolean {
    // Verificar si el usuario está autenticado
    if (!this.authService.isAuthenticated()) {
      console.warn('❌ AdminGuard: Usuario no autenticado, redirigiendo a /login');
      this.router.navigate(['/login']);
      return false;
    }

    // Obtener el usuario actual desde localStorage o el BehaviorSubject
    const userJson = localStorage.getItem('current_user');
    const currentUser = userJson ? JSON.parse(userJson) : null;

    // Verificar si el usuario es administrador
    if (currentUser && currentUser.role === 'admin') {
      console.log('✅ AdminGuard: Acceso permitido (usuario es admin)');
      return true;
    }

    // Si no es admin, denegar acceso
    console.warn('❌ AdminGuard: Usuario no es administrador, redirigiendo a /home');
    this.router.navigate(['/home']);
    return false;
  }
}
