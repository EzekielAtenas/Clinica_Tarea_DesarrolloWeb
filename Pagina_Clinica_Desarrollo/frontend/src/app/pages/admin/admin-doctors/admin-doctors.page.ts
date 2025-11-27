import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BackendDoctorsService } from '../../../services/backend-doctors.service';
import { BackendSpecialtiesService } from '../../../services/backend-specialties.service';
import { ToastController, AlertController, ModalController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-admin-doctors',
  templateUrl: './admin-doctors.page.html',
  styleUrls: ['./admin-doctors.page.scss'],
})
export class AdminDoctorsPage implements OnInit {
  doctors: any[] = [];
  specialties: any[] = [];
  isLoading = false;
  doctorForm!: FormGroup;
  showForm = false;
  existingPatient: any = null; // Paciente encontrado con el RUT

  constructor(
    private doctorsService: BackendDoctorsService,
    private specialtiesService: BackendSpecialtiesService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.initForm();
    this.loadSpecialties();
    this.loadDoctors();
  }

  initForm() {
    this.doctorForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      rut: ['', [Validators.required]],
      email: ['', [Validators.email]],
      phone: [''],
      specialty_id: ['', [Validators.required]],
      password: [''], // Contraseña opcional
      convert_patient: [false] // Flag para convertir paciente existente
    });
  }

  loadSpecialties() {
    this.specialtiesService.getSpecialties().subscribe({
      next: (specialties) => {
        this.specialties = specialties;
      },
      error: (error) => {
        console.error('Error al cargar especialidades:', error);
      }
    });
  }

  loadDoctors() {
    this.isLoading = true;
    this.doctorsService.getDoctors().subscribe({
      next: (doctors) => {
        this.doctors = doctors;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar doctores:', error);
        this.showToast('Error al cargar los doctores', 'danger');
        this.isLoading = false;
      }
    });
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.doctorForm.reset();
      this.existingPatient = null;
    }
  }

  /**
   * Verificar si existe un paciente con el RUT ingresado
   */
  checkExistingPatient() {
    const rut = this.doctorForm.get('rut')?.value;
    
    if (!rut) {
      this.existingPatient = null;
      return;
    }

    // En una aplicación real, llamarías a un servicio backend
    // Para este ejemplo, usamos una lógica simulada
    // El backend verificará esto automáticamente
    console.log('📋 Verificando si existe paciente con RUT:', rut);
    
    // Aquí podrías llamar a un servicio para verificar en el backend
    // Por ahora, el backend lo hará al intentar crear/convertir
  }

  async saveDoctor() {
    if (this.doctorForm.valid) {
      let doctorData = this.doctorForm.value;
      
      // Limpiar datos vacíos
      doctorData = this.cleanDoctorData(doctorData);
      
      // Determinar si es conversión o creación
      const isConverting = doctorData.convert_patient === true;
      
      const operation$ = isConverting 
        ? this.doctorsService.convertPatientToDoctor(doctorData)
        : this.doctorsService.createDoctor(doctorData);
      
      operation$.subscribe({
        next: () => {
          const message = isConverting 
            ? 'Paciente convertido a médico exitosamente'
            : 'Médico creado exitosamente';
          this.showToast(message, 'success');
          this.doctorForm.reset();
          this.showForm = false;
          this.existingPatient = null;
          this.loadDoctors();
        },
        error: (error) => {
          console.error('Error al guardar doctor:', error);
          const errorMsg = error?.error?.detail || 'Error al guardar el médico';
          this.showToast(errorMsg, 'danger');
          
          // Si el error indica que existe un paciente con ese RUT, activar opción de conversión
          if (errorMsg.toLowerCase().includes('paciente')) {
            this.existingPatient = { rut: doctorData.rut };
            this.doctorForm.patchValue({ convert_patient: true });
            console.log('✅ Paciente existente detectado. Marcar convert_patient como true');
          }
        }
      });
    }
  }

  /**
   * Limpiar datos del formulario eliminando campos vacíos
   */
  private cleanDoctorData(data: any): any {
    const cleanedData: any = {};
    
    // Campos requeridos
    cleanedData.name = data.name;
    cleanedData.rut = data.rut;
    cleanedData.specialty_id = data.specialty_id;
    cleanedData.convert_patient = data.convert_patient || false;
    
    // Campos opcionales - solo incluir si tienen valor
    if (data.email && data.email.trim()) {
      cleanedData.email = data.email;
    }
    if (data.phone && data.phone.trim()) {
      cleanedData.phone = data.phone;
    }
    if (data.password && data.password.trim()) {
      cleanedData.password = data.password;
    }
    
    return cleanedData;
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  async deleteDoctor(doctor: any) {
    const alert = await this.alertController.create({
      header: 'Eliminar Médico',
      message: `¿Deseas eliminar a ${doctor.name}?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: () => {
            this.doctorsService.deleteDoctor(doctor.id).subscribe({
              next: () => {
                this.showToast('Médico eliminado', 'success');
                this.loadDoctors();
              },
              error: (error) => {
                this.showToast('Error al eliminar el médico', 'danger');
              }
            });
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
}
