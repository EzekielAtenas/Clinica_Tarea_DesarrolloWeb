import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BackendSpecialtiesService } from '../../../services/backend-specialties.service';
import { ToastController, AlertController, ModalController } from '@ionic/angular';

@Component({
  selector: 'app-admin-specialties',
  templateUrl: './admin-specialties.page.html',
  styleUrls: ['./admin-specialties.page.scss'],
})
export class AdminSpecialtiesPage implements OnInit {
  specialties: any[] = [];
  isLoading = false;
  showForm = false;
  specialtyForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private specialtiesService: BackendSpecialtiesService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController,
    private formBuilder: FormBuilder,
    private modalController: ModalController
  ) {}

  ngOnInit() {
    this.initializeForm();
    this.loadSpecialties();
  }

  initializeForm() {
    this.specialtyForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  loadSpecialties() {
    this.isLoading = true;
    this.specialtiesService.getSpecialties().subscribe({
      next: (specialties) => {
        this.specialties = specialties;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar especialidades:', error);
        this.showToast('Error al cargar las especialidades', 'danger');
        this.isLoading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.specialtyForm.reset();
    }
  }

  async createSpecialty() {
    if (this.specialtyForm.invalid) {
      this.showToast('Por favor completa todos los campos', 'warning');
      return;
    }

    this.isSubmitting = true;
    const formValue = this.specialtyForm.value;

    this.specialtiesService.createSpecialty(formValue).subscribe({
      next: (result: any) => {
        this.showToast('Especialidad creada exitosamente', 'success');
        this.specialtyForm.reset();
        this.showForm = false;
        this.loadSpecialties();
        this.isSubmitting = false;
      },
      error: (error: any) => {
        console.error('Error creating specialty:', error);
        this.showToast('Error al crear la especialidad', 'danger');
        this.isSubmitting = false;
      }
    });
  }

  async deleteSpecialty(specialty: any) {
    const alert = await this.alertController.create({
      header: 'Eliminar Especialidad',
      message: `¿Deseas eliminar ${specialty.name}?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: () => {
            this.showToast('Especialidad eliminada', 'success');
            this.loadSpecialties();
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
