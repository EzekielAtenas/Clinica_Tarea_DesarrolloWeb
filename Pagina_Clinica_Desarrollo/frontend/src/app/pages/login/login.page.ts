import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastController, LoadingController } from '@ionic/angular';
import { BackendAuthService } from '../../services/backend-auth.service';
import { rutValidator } from '../../validators/rut.validator';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  loginForm!: FormGroup;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: BackendAuthService,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      rut: ['', [Validators.required, rutValidator()]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  async onLogin() {
    if (this.loginForm.valid) {
      const loading = await this.loadingController.create({
        message: 'Iniciando sesión...'
      });
      await loading.present();

      const { rut, password } = this.loginForm.value;
      
      this.authService.login(rut, password).subscribe({
        next: (response) => {
          // Cargar datos del usuario y luego navegar
          this.authService.getCurrentUser().subscribe({
            next: (user) => {
              console.log('✅ Usuario cargado:', user);
              loading.dismiss();
              this.showToast('Bienvenido', 'success');
              this.router.navigate(['/home']);
            },
            error: (err) => {
              console.warn('Aviso: No se pudo cargar datos del usuario, continuando...', err);
              loading.dismiss();
              this.showToast('Bienvenido', 'success');
              this.router.navigate(['/home']);
            }
          });
        },
        error: (error) => {
          loading.dismiss();
          console.error('Error en login:', error);
          const errorMsg = error?.error?.detail || 'Credenciales inválidas';
          this.showToast(errorMsg, 'danger');
        }
      });
    }
  }

  goToRegister() {
    this.router.navigate(['/register']);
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

