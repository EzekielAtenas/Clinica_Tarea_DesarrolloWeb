import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject, Observable } from 'rxjs';
import { Appointment, Doctor, Specialty, User } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private appointmentsSubject = new BehaviorSubject<Appointment[]>([]);
  public appointments$: Observable<Appointment[]> = this.appointmentsSubject.asObservable();
  
  private specialties: Specialty[] = [];
  private doctors: Doctor[] = [];
  private storageInitialized = false;

  constructor(private storage: Storage) {
    this.init();
  }

  async init() {
    await this.storage.create();
    this.storageInitialized = true;
    await this.loadInitialData();
  }

  private async loadInitialData() {
    // Cargar datos desde storage o inicializar con datos por defecto
    let users: User[] = await this.storage.get('users');
    if (!users || users.length === 0) {
      users = this.getDefaultUsers();
      await this.storage.set('users', users);
    }

    let appointments: Appointment[] = await this.storage.get('appointments');
    if (!appointments || appointments.length === 0) {
      appointments = this.getDefaultAppointments();
      await this.storage.set('appointments', appointments);
    }
    this.appointmentsSubject.next(appointments);

    let specialties: Specialty[] = await this.storage.get('specialties');
    if (!specialties || specialties.length === 0) {
      specialties = this.getDefaultSpecialties();
      await this.storage.set('specialties', specialties);
    }
    this.specialties = specialties;

    let doctors: Doctor[] = await this.storage.get('doctors');
    if (!doctors || doctors.length === 0) {
      doctors = this.getDefaultDoctors();
      await this.storage.set('doctors', doctors);
    }
    this.doctors = doctors;
  }

  // Appointments CRUD
  async getAppointments(): Promise<Appointment[]> {
    await this.ensureStorageInit();
    const appointments = await this.storage.get('appointments') || [];
    this.appointmentsSubject.next(appointments);
    return appointments;
  }

  async addAppointment(appointment: Omit<Appointment, 'id'>): Promise<Appointment> {
    await this.ensureStorageInit();
    const appointments = await this.getAppointments();
    const newAppointment: Appointment = {
      ...appointment,
      id: Date.now().toString()
    };
    appointments.push(newAppointment);
    await this.storage.set('appointments', appointments);
    this.appointmentsSubject.next(appointments);
    return newAppointment;
  }

  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<boolean> {
    await this.ensureStorageInit();
    const appointments = await this.getAppointments();
    const index = appointments.findIndex(a => a.id === id);
    if (index !== -1) {
      appointments[index] = { ...appointments[index], ...updates };
      await this.storage.set('appointments', appointments);
      this.appointmentsSubject.next(appointments);
      return true;
    }
    return false;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    await this.ensureStorageInit();
    const appointments = await this.getAppointments();
    const filtered = appointments.filter(a => a.id !== id);
    if (filtered.length !== appointments.length) {
      await this.storage.set('appointments', filtered);
      this.appointmentsSubject.next(filtered);
      return true;
    }
    return false;
  }

  // Specialties
  async getSpecialties(): Promise<Specialty[]> {
    await this.ensureStorageInit();
    return this.specialties;
  }

  // Doctors
  async getDoctors(specialty?: string): Promise<Doctor[]> {
    await this.ensureStorageInit();
    if (specialty) {
      return this.doctors.filter(d => d.specialty === specialty);
    }
    return this.doctors;
  }

  private async ensureStorageInit(): Promise<void> {
    if (!this.storageInitialized) {
      await this.init();
    }
  }

  // Datos por defecto
  private getDefaultUsers(): User[] {
    return [
      {
        id: '1',
        name: 'Paciente Prueba',
        rut: '11.111.111-1',
        email: 'paciente@test.com',
        password: 'paciente123',
        role: 'patient'
      },
      {
        id: '2',
        name: 'Admin Prueba',
        rut: '22.222.222-2',
        email: 'admin@test.com',
        password: 'admin123',
        role: 'admin'
      }
    ];
  }

  private getDefaultAppointments(): Appointment[] {
    return [
      {
        id: '1',
        patientName: 'Ana Torres',
        patientRut: '12.345.678-9',
        patientEmail: 'ana@test.com',
        specialty: 'Pediatría',
        doctor: 'Dra. López',
        date: '2025-12-15',
        time: '10:00',
        status: 'confirmed'
      },
      {
        id: '2',
        patientName: 'Carlos Mendoza',
        patientRut: '13.456.789-0',
        patientEmail: 'carlos@test.com',
        specialty: 'Dermatología',
        doctor: 'Dr. Soto',
        date: '2025-12-16',
        time: '14:30',
        status: 'confirmed'
      }
    ];
  }

  private getDefaultSpecialties(): Specialty[] {
    return [
      { id: '1', name: 'Medicina General' },
      { id: '2', name: 'Pediatría' },
      { id: '3', name: 'Ginecología' },
      { id: '4', name: 'Dermatología' },
      { id: '5', name: 'Odontología' },
      { id: '6', name: 'Traumatología' }
    ];
  }

  private getDefaultDoctors(): Doctor[] {
    return [
      { id: '1', name: 'Dr. García', specialty: 'Medicina General' },
      { id: '2', name: 'Dra. López', specialty: 'Pediatría' },
      { id: '3', name: 'Dra. Martínez', specialty: 'Ginecología' },
      { id: '4', name: 'Dr. Soto', specialty: 'Dermatología' },
      { id: '5', name: 'Dra. Vargas', specialty: 'Odontología' },
      { id: '6', name: 'Dr. Rojas', specialty: 'Traumatología' }
    ];
  }
}
