import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AdminDoctorsPageRoutingModule } from './admin-doctors-routing.module';
import { AdminDoctorsPage } from './admin-doctors.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    AdminDoctorsPageRoutingModule
  ],
  declarations: [AdminDoctorsPage]
})
export class AdminDoctorsPageModule {}
