import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./pages/login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: 'register',
    loadChildren: () => import('./pages/register/register.module').then(m => m.RegisterPageModule)
  },
  {
    path: 'home',
    loadChildren: () => import('./pages/home/home.module').then(m => m.HomePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'doctor-home',
    loadChildren: () => import('./pages/doctor-home/doctor-home.module').then(m => m.DoctorHomePageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'new-appointment',
    loadChildren: () => import('./pages/new-appointment/new-appointment.module').then(m => m.NewAppointmentPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'edit-appointment/:id',
    loadChildren: () => import('./pages/edit-appointment/edit-appointment.module').then(m => m.EditAppointmentPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/doctors',
    loadChildren: () => import('./pages/admin/admin-doctors/admin-doctors.module').then(m => m.AdminDoctorsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/specialties',
    loadChildren: () => import('./pages/admin/admin-specialties/admin-specialties.module').then(m => m.AdminSpecialtiesPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/appointments',
    loadChildren: () => import('./pages/admin/admin-appointments/admin-appointments.module').then(m => m.AdminAppointmentsPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/users',
    loadChildren: () => import('./pages/admin/admin-users/admin-users.module').then(m => m.AdminUsersPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'test-connection',
    loadChildren: () => import('./test-connection/test-connection.module').then(m => m.TestConnectionPageModule)
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
