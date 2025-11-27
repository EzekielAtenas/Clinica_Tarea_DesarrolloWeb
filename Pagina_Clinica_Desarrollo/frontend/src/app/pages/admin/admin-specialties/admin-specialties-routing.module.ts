import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminSpecialtiesPage } from './admin-specialties.page';

const routes: Routes = [
  {
    path: '',
    component: AdminSpecialtiesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminSpecialtiesPageRoutingModule {}
