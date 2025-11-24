import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastController, LoadingController } from '@ionic/angular';
import { BackendAppointmentsService } from '../../services/backend-appointments.service';
import { BackendSpecialtiesService } from '../../services/backend-specialties.service';
import { BackendDoctorsService } from '../../services/backend-doctors.service';
import { BackendAuthService } from '../../services/backend-auth.service';

@Component({
  selector: 'app-new-appointment',
  templateUrl: './new-appointment.page.html',
  styleUrls: ['./new-appointment.page.scss'],
})
export class NewAppointmentPage implements OnInit {
  appointmentForm!: FormGroup;
  specialties: any[] = [];
  doctors: any[] = [];
  filteredDoctors: any[] = [];
  minDate: string;
  currentUser: any;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private appointmentsService: BackendAppointmentsService,
    private specialtiesService: BackendSpecialtiesService,
    private doctorsService: BackendDoctorsService,
    private authService: BackendAuthService,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
  }

  async ngOnInit() {
    this.currentUser = this.authService.getCurrentUserValue();
    
    this.appointmentForm = this.fb.group({
      patientName: [{ value: this.currentUser?.name || '', disabled: true }, Validators.required],
      patientRut: [{ value: this.currentUser?.rut || '', disabled: true }, Validators.required],
      patientEmail: [{ value: this.currentUser?.email || '', disabled: true }, Validators.required],
      specialty: ['', Validators.required],
      doctor: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required]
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
  }

  onSpecialtyChange() {
    const specialtyName = this.appointmentForm.get('specialty')?.value;
    if (specialtyName) {
      // Encontrar el ID de la especialidad por nombre
      const specialty = this.specialties.find(s => s.name === specialtyName);
      if (specialty) {
        this.filteredDoctors = this.doctors.filter(d => d.specialty_id === specialty.id);
        this.appointmentForm.patchValue({ doctor: '' });
      }
    }
  }

  async onSubmit() {
    if (this.appointmentForm.valid) {
      const loading = await this.loadingController.create({
        message: 'Creando cita...'
      });
      await loading.present();

      // Encontrar el ID del doctor seleccionado
      const doctorName = this.appointmentForm.get('doctor')?.value;
      const selectedDoctor = this.doctors.find(d => d.name === doctorName);
      
      if (!selectedDoctor) {
        loading.dismiss();
        this.showToast('Doctor no válido', 'danger');
        return;
      }

      const appointmentData = {
        doctor_id: selectedDoctor.id,
        date: this.appointmentForm.get('date')?.value,
        time: this.appointmentForm.get('time')?.value,
        notes: ''
      };

      this.appointmentsService.createAppointment(appointmentData).subscribe({
        next: (newAppointment) => {
          console.log('✅ Cita creada:', newAppointment);
          loading.dismiss();
          this.showToast('Cita creada exitosamente', 'success');
          this.router.navigate(['/home']);
        },
        error: (error) => {
          loading.dismiss();
          console.error('Error al crear cita:', error);
          this.showToast('Error al crear la cita', 'danger');
        }
      });
    }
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
