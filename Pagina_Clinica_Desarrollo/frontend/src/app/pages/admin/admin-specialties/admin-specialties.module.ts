import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AdminSpecialtiesPageRoutingModule } from './admin-specialties-routing.module';
import { AdminSpecialtiesPage } from './admin-specialties.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    AdminSpecialtiesPageRoutingModule
  ],
  declarations: [AdminSpecialtiesPage]
})
export class AdminSpecialtiesPageModule {}
