import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { BackendAuthService } from '../../services/backend-auth.service';
import { BackendAppointmentsService } from '../../services/backend-appointments.service';
import { ExternalApiService } from '../../services/external-api.service';
import { HealthNews } from '../../models/models';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * Interface para el usuario logueado.
 * Nota: La seguridad real está garantizada por el backend.
 * Esta es solo una representación de cliente del usuario.
 */
interface CurrentUser {
  id: number;
  name: string;
  rut: string;
  role: 'patient' | 'admin' | 'doctor';
  email?: string;
}

/**
 * Interface para los datos de una cita médica
 */
interface Appointment {
  id: number;
  patient_name: string;
  doctor_name: string;
  specialty: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  isUpdating?: boolean;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit, OnDestroy {
  // Usuario actual
  currentUser: CurrentUser | null = null;

  // Citas
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];

  // Noticias de salud
  healthNews: HealthNews[] = [];

  // Opciones para filtros (especialidades y médicos únicos)
  specialties: string[] = [];
  doctors: string[] = [];

  // Valores de filtro
  filterSpecialty = '';
  filterDoctor = '';
  filterStatus = '';

  // Control de visibilidad de secciones
  showNews = true;
  showFilters = true;

  // Estados de carga
  isLoading = false;

  // Subject para desuscribirse automáticamente al destruir el componente (buena práctica RxJS)
  private destroy$ = new Subject<void>();

  constructor(
    private authService: BackendAuthService,
    private appointmentsService: BackendAppointmentsService,
    private externalApiService: ExternalApiService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  /**
   * Ciclo de vida: Inicialización del componente.
   * Suscribe al usuario actual y carga datos iniciales.
   */
  async ngOnInit() {
    // Subscribirse al usuario actual para reactividad
    // Utiliza takeUntil para desuscribirse automáticamente al destruir el componente
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user as CurrentUser | null;
        console.log('👤 Usuario actualizado en home:', user);

        // Si el usuario es doctor, redirigir a doctor-home
        // (La validación de roles se maneja en backend, esto es solo UX)
        if (user && (user.role as string) === 'doctor') {
          console.log('👨‍⚕️ Rediriendo a doctor-home...');
          this.router.navigate(['/doctor-home']);
          return;
        }

        // Cargar datos solo si el usuario existe y no es doctor
        if (user && user.role !== 'doctor') {
          this.loadAppointments();
          this.loadExternalData();
        }
      });
  }

  /**
   * Ciclo de vida: Se ejecuta cada vez que la página entra en vista.
   * Útil para actualizar datos cuando el usuario vuelve del back stack.
   */
  ionViewWillEnter() {
    // Recargar citas cada vez que el usuario vuelve a home
    console.log('🔄 Volviendo a home, recargando citas...');

    // Solo cargar si NO es admin (los admins no ven citas de pacientes)
    if (this.currentUser && this.currentUser.role !== 'admin') {
      this.loadAppointments();
    }
  }

  /**
   * Ciclo de vida: Se ejecuta al destruir el componente.
   * Completa el Subject destroy$ para desuscribirse automáticamente.
   * Buena práctica para prevenir memory leaks.
   */
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Determina si el usuario actual es administrador.
   * Getter para usar en el template sin lógica compleja.
   */
  get isAdmin(): boolean {
    return this.currentUser ? this.currentUser.role === 'admin' : false;
  }

  /**
   * Determina si el usuario actual es un paciente.
   * Un paciente es cualquier usuario que no sea admin ni doctor.
   */
  get isPatient(): boolean {
    return this.currentUser ? this.currentUser.role === 'patient' : false;
  }

  /**
   * Carga las citas del usuario actual desde el backend.
   * Si es paciente: obtiene solo sus citas.
   * Si es admin: obtiene todas las citas (según backend).
   */
  async loadAppointments() {
    this.isLoading = true;
    this.appointmentsService.getAppointments().subscribe({
      next: (appointments: Appointment[]) => {
        console.log('📋 Citas cargadas en home:', appointments);
        this.appointments = appointments;
        this.filteredAppointments = [...this.appointments];

        // Extraer especialidades y médicos únicos para los filtros
        this.specialties = [...new Set(appointments.map(a => a.specialty).filter(s => s))];
        this.doctors = [...new Set(appointments.map(a => a.doctor_name).filter(d => d))];

        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar citas:', error);
        this.showToast('Error al cargar las citas', 'danger');
        this.isLoading = false;
      }
    });
  }

  /**
   * Carga noticias de salud desde una API externa.
   * Se limita a las primeras 5 noticias para no saturar la UI.
   */
  async loadExternalData() {
    // Cargar noticias de salud
    this.externalApiService.getHealthNews().subscribe({
      next: (news) => {
        this.healthNews = news.slice(0, 5); // Solo las primeras 5
      },
      error: (err) => console.error('Error cargando noticias:', err)
    });
  }

  /**
   * Aplica los filtros actuales a la lista de citas.
   * Filtra por especialidad, médico y estado.
   */
  applyFilters() {
    this.filteredAppointments = this.appointments.filter(appointment => {
      const matchesSpecialty = !this.filterSpecialty || appointment.specialty === this.filterSpecialty;
      const matchesDoctor = !this.filterDoctor || appointment.doctor_name === this.filterDoctor;
      const matchesStatus = !this.filterStatus || appointment.status === this.filterStatus;

      return matchesSpecialty && matchesDoctor && matchesStatus;
    });
  }

  /**
   * Limpia todos los filtros activos.
   */
  clearFilters() {
    this.filterSpecialty = '';
    this.filterDoctor = '';
    this.filterStatus = '';
    this.filteredAppointments = [...this.appointments];
  }

  /**
   * Alterna la visibilidad de la sección de noticias de salud.
   */
  toggleNews() {
    this.showNews = !this.showNews;
  }

  /**
   * Alterna la visibilidad de la sección de filtros.
   */
  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  /**
   * Navega a la página de creación de una nueva cita.
   */
  goToNewAppointment() {
    this.router.navigate(['/new-appointment']);
  }

  /**
   * Navega a la página de edición de una cita específica.
   */
  async editAppointment(appointment: Appointment) {
    this.router.navigate(['/edit-appointment', appointment.id]);
  }

  /**
   * Muestra un diálogo de confirmación para cancelar una cita.
   * Si se confirma, actualiza el estado a 'cancelled'.
   */
  async cancelAppointment(appointment: Appointment) {
    const alert = await this.alertController.create({
      header: 'Cancelar Cita',
      message: '¿Estás seguro de que deseas cancelar esta cita?',
      buttons: [
        {
          text: 'No',
          role: 'cancel'
        },
        {
          text: 'Sí, Cancelar',
          handler: async () => {
            this.appointmentsService.updateAppointment(appointment.id, {
              status: 'cancelled'
            }).subscribe({
              next: () => {
                this.showToast('Cita cancelada exitosamente', 'success');
                this.loadAppointments();
              },
              error: (error) => {
                console.error('Error al cancelar cita:', error);
                this.showToast('Error al cancelar la cita', 'danger');
              }
            });
          }
        }
      ]
    });

    await alert.present();
  }

  /**
   * Muestra un diálogo de confirmación para cerrar sesión.
   * Si se confirma, ejecuta logout y navega a login.
   */
  async logout() {
    const alert = await this.alertController.create({
      header: 'Cerrar Sesión',
      message: '¿Deseas cerrar sesión?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Cerrar Sesión',
          handler: async () => {
            this.authService.logout();
            this.router.navigate(['/login']);
          }
        }
      ]
    });

    await alert.present();
  }

  // ============================================
  // Navegación al panel de administrador
  // ============================================

  /**
   * Navega a la página de gestión de médicos (solo admin).
   */
  goToAdminDoctors() {
    this.router.navigate(['/admin/doctors']);
  }

  /**
   * Navega a la página de gestión de especialidades (solo admin).
   */
  goToAdminSpecialties() {
    this.router.navigate(['/admin/specialties']);
  }

  /**
   * Navega a la página de gestión de citas (solo admin).
   */
  goToAdminAppointments() {
    this.router.navigate(['/admin/appointments']);
  }

  /**
   * Navega a la página de gestión de usuarios (solo admin).
   */
  goToAdminUsers() {
    this.router.navigate(['/admin/users']);
  }

  // ============================================
  // Métodos privados y utilitarios
  // ============================================

  /**
   * Muestra un toast (notificación emergente) al usuario.
   *
   * @param message - Texto del mensaje
   * @param color - Color del toast (success, danger, warning, etc.)
   */
  private async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'top'
    });
    toast.present();
  }

  /**
   * Retorna el color de Ionic según el estado de la cita.
   *
   * @param status - Estado de la cita
   * @returns Color de Ionic (success, warning, danger, secondary, etc.)
   */
  getStatusColor(status: string): string {
    switch (status) {
      case 'confirmed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'danger';
      case 'completed':
        return 'secondary';
      default:
        return 'medium';
    }
  }

  /**
   * Retorna el texto en español según el estado de la cita.
   *
   * @param status - Estado de la cita
   * @returns Texto en español del estado
   */
  getStatusText(status: string): string {
    switch (status) {
      case 'confirmed':
        return 'Confirmada';
      case 'pending':
        return 'Pendiente';
      case 'cancelled':
        return 'Cancelada';
      case 'completed':
        return 'Completada';
      default:
        return 'Desconocido';
    }
  }

  /**
   * Función de trackBy para optimizar ngFor.
   * Ayuda a Angular a identificar elementos de manera única.
   *
   * @param index - Índice del elemento
   * @param appointment - Objeto de la cita
   * @returns ID único de la cita
   */
  trackByAppointment(index: number, appointment: Appointment): number | string {
    return appointment.id || index;
  }
}
