import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { BackendAuthService } from '../../services/backend-auth.service';
import { BackendAppointmentsService } from '../../services/backend-appointments.service';

@Component({
  selector: 'app-doctor-home',
  templateUrl: './doctor-home.page.html',
  styleUrls: ['./doctor-home.page.scss'],
})
export class DoctorHomePage implements OnInit {
  currentUser: any = null;
  appointments: any[] = [];
  filteredAppointments: any[] = [];
  
  // Opciones para filtros
  filterStatus = '';
  filterPatient = '';
  patients: string[] = [];
  
  showFilters = true;
  isLoading = false;

  constructor(
    private authService: BackendAuthService,
    private appointmentsService: BackendAppointmentsService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  async ngOnInit() {
    // Subscribirse al usuario actual para reactividad
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      console.log('👨‍⚕️ Doctor usuario cargado:', user);
    });
    
    await this.loadAppointments();
  }

  ionViewWillEnter() {
    // Recargar citas cada vez que el doctor vuelve a home
    console.log('🔄 Volviendo a doctor home, recargando citas...');
    this.loadAppointments();
  }

  async loadAppointments() {
    this.isLoading = true;
    this.appointmentsService.getAppointments().subscribe({
      next: (appointments) => {
        console.log('📋 Citas cargadas para doctor:', appointments);
        this.appointments = appointments;
        this.filteredAppointments = [...this.appointments];
        
        // Extraer pacientes únicos
        this.patients = [...new Set(appointments.map(a => a.patient_name).filter(p => p))];
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar citas:', error);
        this.showToast('Error al cargar las citas', 'danger');
        this.isLoading = false;
      }
    });
  }

  applyFilters() {
    this.filteredAppointments = this.appointments.filter(appointment => {
      const matchesStatus = !this.filterStatus || appointment.status === this.filterStatus;
      const matchesPatient = !this.filterPatient || appointment.patient_name === this.filterPatient;
      
      return matchesStatus && matchesPatient;
    });
  }

  clearFilters() {
    this.filterStatus = '';
    this.filterPatient = '';
    this.filteredAppointments = [...this.appointments];
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  async confirmAppointment(appointment: any) {
    appointment.isUpdating = true;
    const alert = await this.alertController.create({
      header: 'Confirmar Cita',
      message: `¿Confirmar la cita de ${appointment.patient_name} para el ${appointment.date}?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            appointment.isUpdating = false;
          }
        },
        {
          text: 'Confirmar',
          handler: () => {
            this.appointmentsService.updateAppointment(appointment.id, {
              status: 'confirmed'
            }).subscribe({
              next: () => {
                this.showToast('Cita confirmada', 'success');
                appointment.isUpdating = false;
                this.loadAppointments();
              },
              error: (error) => {
                this.showToast('Error al confirmar la cita', 'danger');
                appointment.isUpdating = false;
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }

  async completeAppointment(appointment: any) {
    appointment.isUpdating = true;
    const alert = await this.alertController.create({
      header: 'Marcar como Completada',
      message: `¿Marcar la cita de ${appointment.patient_name} como completada?`,
      buttons: [
        {
          text: 'No',
          role: 'cancel',
          handler: () => {
            appointment.isUpdating = false;
          }
        },
        {
          text: 'Sí, Completar',
          handler: () => {
            this.appointmentsService.updateAppointment(appointment.id, {
              status: 'completed'
            }).subscribe({
              next: () => {
                this.showToast('Cita completada', 'success');
                appointment.isUpdating = false;
                this.loadAppointments();
              },
              error: (error) => {
                this.showToast('Error al completar la cita', 'danger');
                appointment.isUpdating = false;
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }

  async cancelAppointment(appointment: any) {
    appointment.isUpdating = true;
    const alert = await this.alertController.create({
      header: 'Cancelar Cita',
      message: `¿Cancelar la cita de ${appointment.patient_name}?`,
      buttons: [
        {
          text: 'No',
          role: 'cancel',
          handler: () => {
            appointment.isUpdating = false;
          }
        },
        {
          text: 'Sí, Cancelar',
          handler: () => {
            this.appointmentsService.updateAppointment(appointment.id, {
              status: 'cancelled'
            }).subscribe({
              next: () => {
                this.showToast('Cita cancelada', 'success');
                appointment.isUpdating = false;
                this.loadAppointments();
              },
              error: (error) => {
                this.showToast('Error al cancelar la cita', 'danger');
                appointment.isUpdating = false;
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }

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

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'top'
    });
    toast.present();
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'confirmed': return 'success';
      case 'pending': return 'warning';
      case 'cancelled': return 'danger';
      case 'completed': return 'secondary';
      default: return 'medium';
    }
  }

  getStatusText(status: string): string {
    switch(status) {
      case 'confirmed': return 'Confirmada';
      case 'pending': return 'Pendiente';
      case 'cancelled': return 'Cancelada';
      case 'completed': return 'Completada';
      default: return 'Desconocido';
    }
  }

  trackByAppointment(index: number, appointment: any): any {
    return appointment.id || index;
  }
}
