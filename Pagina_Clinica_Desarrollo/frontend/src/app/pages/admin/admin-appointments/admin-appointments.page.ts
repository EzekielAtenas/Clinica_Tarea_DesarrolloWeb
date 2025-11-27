import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BackendAppointmentsService } from '../../../services/backend-appointments.service';
import { ToastController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-admin-appointments',
  templateUrl: './admin-appointments.page.html',
  styleUrls: ['./admin-appointments.page.scss'],
})
export class AdminAppointmentsPage implements OnInit {
  appointments: any[] = [];
  isLoading = false;
  showAppointments = false;

  constructor(
    private appointmentsService: BackendAppointmentsService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    this.isLoading = true;
    this.appointmentsService.getAppointments().subscribe({
      next: (appointments) => {
        console.log('📋 Citas cargadas en admin:', appointments);
        this.appointments = appointments;
        console.log('🔍 Primera cita:', this.appointments[0]);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar citas:', error);
        this.showToast('Error al cargar las citas', 'danger');
        this.isLoading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  toggleAppointments() {
    this.showAppointments = !this.showAppointments;
  }

  getStatusColor(status: string): string {
    switch(status) {
      case 'pending': return 'warning';
      case 'confirmed': return 'success';
      case 'cancelled': return 'danger';
      case 'completed': return 'medium';
      default: return 'secondary';
    }
  }

  getStatusText(status: string): string {
    const statusMap: {[key: string]: string} = {
      'pending': 'Pendiente',
      'confirmed': 'Confirmada',
      'cancelled': 'Cancelada',
      'completed': 'Completada'
    };
    return statusMap[status] || status;
  }

  async confirmAppointment(appointment: any) {
    appointment.isUpdating = true;
    const alert = await this.alertController.create({
      header: 'Confirmar Cita',
      message: `¿Confirmar la cita de ${appointment.patient_name}?`,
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

  trackByAppointment(index: number, appointment: any): any {
    return appointment.id || index;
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
}
