import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, AlertController } from '@ionic/angular';
import { BackendAuthService } from '../../../services/backend-auth.service';
import { BackendUsersService } from '../../../services/backend-users.service';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.page.html',
  styleUrls: ['./admin-users.page.scss'],
})
export class AdminUsersPage implements OnInit {
  users: any[] = [];
  isLoading = false;

  constructor(
    private authService: BackendAuthService,
    private usersService: BackendUsersService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading = true;
    this.authService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.showToast('Error al cargar los usuarios', 'danger');
        this.isLoading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  getRoleText(role: string): string {
    return role === 'admin' ? 'Administrador' : role === 'doctor' ? 'Médico' : 'Paciente';
  }

  getRoleColor(role: string): string {
    if (role === 'admin') return 'primary';
    if (role === 'doctor') return 'warning';
    return 'success';
  }

  async deleteUser(user: any) {
    // No permitir eliminar al usuario actual (si lo obtenemos del localStorage)
    const currentUserRut = localStorage.getItem('current_user_rut');
    if (user.rut === currentUserRut) {
      await this.showToast('No puedes eliminar tu propia cuenta', 'warning');
      return;
    }

    // No permitir eliminar otros admins
    if (user.role === 'admin') {
      await this.showToast('No se pueden eliminar cuentas de administrador', 'danger');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Eliminar Usuario',
      message: `¿Deseas eliminar a ${user.name}? Se eliminarán todas sus citas y datos asociados.`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: () => {
            this.usersService.deleteUserByRut(user.rut).subscribe({
              next: () => {
                this.showToast('Usuario eliminado exitosamente', 'success');
                this.loadUsers();
              },
              error: (error) => {
                console.error('Error al eliminar usuario:', error);
                const errorMsg = error?.error?.detail || 'Error al eliminar el usuario';
                this.showToast(errorMsg, 'danger');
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
