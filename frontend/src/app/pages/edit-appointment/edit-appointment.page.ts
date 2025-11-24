import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastController, LoadingController, AlertController } from '@ionic/angular';
import { BackendAppointmentsService } from '../../services/backend-appointments.service';
import { BackendSpecialtiesService } from '../../services/backend-specialties.service';
import { BackendDoctorsService } from '../../services/backend-doctors.service';

@Component({
  selector: 'app-edit-appointment',
  templateUrl: './edit-appointment.page.html',
  styleUrls: ['./edit-appointment.page.scss'],
})
export class EditAppointmentPage implements OnInit {
  appointmentForm!: FormGroup;
  specialties: any[] = [];
  doctors: any[] = [];
  filteredDoctors: any[] = [];
  minDate: string;
  appointmentId: number = 0;
  appointment: any = null;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private appointmentsService: BackendAppointmentsService,
    private specialtiesService: BackendSpecialtiesService,
    private doctorsService: BackendDoctorsService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private alertController: AlertController
  ) {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
  }

  async ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.appointmentId = idParam ? parseInt(idParam) : 0;
    
    this.appointmentForm = this.fb.group({
      doctor_id: ['', [Validators.required]],
      date: ['', [Validators.required]],
      time: ['', [Validators.required]],
      notes: ['']
    });

    // Cargar especialidades
    this.specialtiesService.getSpecialties().subscribe({
      next: (specialties) => {
        this.specialties = specialties;
      },
      error: (error) => {
        console.error('Error al cargar especialidades:', error);
        this.showToast('Error al cargar especialidades', 'danger');
      }
    });

    // Cargar doctores
    this.doctorsService.getDoctors().subscribe({
      next: (doctors) => {
        this.doctors = doctors;
      },
      error: (error) => {
        console.error('Error al cargar doctores:', error);
        this.showToast('Error al cargar doctores', 'danger');
      }
    });

    await this.loadAppointment();
  }

  async loadAppointment() {
    this.appointmentsService.getAppointment(this.appointmentId).subscribe({
      next: (appointment) => {
        this.appointment = appointment;
        this.appointmentForm.patchValue({
          doctor_id: appointment.doctor_id,
          date: appointment.date,
          time: appointment.time,
          notes: appointment.notes || ''
        });
        this.onSpecialtyChange();
      },
      error: (error) => {
        console.error('Error al cargar cita:', error);
        this.showToast('Error al cargar la cita', 'danger');
      }
    });
  }

  onSpecialtyChange() {
    // Se puede dejar vacío o implementar filtrado si es necesario
  }

  async onSubmit() {
    if (this.appointmentForm.valid) {
      const loading = await this.loadingController.create({
        message: 'Actualizando cita...'
      });
      await loading.present();

      const appointmentData = {
        doctor_id: parseInt(this.appointmentForm.get('doctor_id')?.value),
        date: this.appointmentForm.get('date')?.value,
        time: this.appointmentForm.get('time')?.value,
        notes: this.appointmentForm.get('notes')?.value || ''
      };

      this.appointmentsService.updateAppointment(this.appointmentId, appointmentData).subscribe({
        next: () => {
          loading.dismiss();
          this.showToast('Cita actualizada exitosamente', 'success');
          this.router.navigate(['/home']);
        },
        error: (error) => {
          loading.dismiss();
          console.error('Error al actualizar cita:', error);
          this.showToast('Error al actualizar la cita', 'danger');
        }
      });
    }
  }

  async confirmDelete() {
    const alert = await this.alertController.create({
      header: 'Eliminar Cita',
      message: '¿Estás seguro de que deseas eliminar esta cita?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.deleteAppointment();
          }
        }
      ]
    });

    await alert.present();
  }

  async deleteAppointment() {
    const loading = await this.loadingController.create({
      message: 'Eliminando cita...'
    });
    await loading.present();

    this.appointmentsService.deleteAppointment(this.appointmentId).subscribe({
      next: () => {
        loading.dismiss();
        this.showToast('Cita eliminada exitosamente', 'success');
        this.router.navigate(['/home']);
      },
      error: (error) => {
        loading.dismiss();
        console.error('Error al eliminar cita:', error);
        this.showToast('Error al eliminar la cita', 'danger');
      }
    });
  }

  cancel() {
    this.router.navigate(['/home']);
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
