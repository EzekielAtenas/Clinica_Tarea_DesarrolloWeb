import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastController, LoadingController } from '@ionic/angular';
import { BackendAuthService } from '../../services/backend-auth.service';
import { rutValidator } from '../../validators/rut.validator';
import { RutAsyncValidator } from '../../validators/rut-async.validator';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {
  registerForm!: FormGroup;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: BackendAuthService,
    private rutAsyncValidator: RutAsyncValidator,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {}

  ngOnInit() {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      rut: ['', [Validators.required, rutValidator()], [this.rutAsyncValidator.existsValidator()]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  async onRegister() {
    if (this.registerForm.valid) {
      const loading = await this.loadingController.create({
        message: 'Creando cuenta...'
      });
      await loading.present();

      const formData = {
        name: this.registerForm.get('name')?.value,
        rut: this.registerForm.get('rut')?.value,
        email: this.registerForm.get('email')?.value,
        password: this.registerForm.get('password')?.value,
        role: 'patient' as const
      };

      this.authService.register(formData).subscribe({
        next: async (response) => {
          await loading.dismiss();
          await this.showToast('Cuenta creada exitosamente. Por favor, inicia sesión', 'success');
          this.router.navigate(['/login']);
        },
        error: async (error) => {
          await loading.dismiss();
          console.error('Error en registro:', error);
          const errorMsg = error?.error?.detail || 'Error al crear la cuenta';
          await this.showToast(errorMsg, 'danger');
        }
      });
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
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
