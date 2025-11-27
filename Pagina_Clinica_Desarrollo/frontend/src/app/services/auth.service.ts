import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();
  private storageInitialized = false;

  constructor(private storage: Storage) {
    this.init();
  }

  async init() {
    await this.storage.create();
    this.storageInitialized = true;
    
    // Inicializar usuarios por defecto si no existen
    let users: User[] = await this.storage.get('users');
    if (!users || users.length === 0) {
      users = this.getDefaultUsers();
      await this.storage.set('users', users);
    }
    
    const user = await this.storage.get('currentUser');
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  async login(rut: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    await this.ensureStorageInit();
    const users: User[] = await this.storage.get('users') || [];
    
    console.log('Usuarios en storage:', users);
    console.log('Intentando login con:', { rut, password });
    
    const user = users.find(u => u.rut === rut && u.password === password);
    
    if (user) {
      await this.storage.set('currentUser', user);
      this.currentUserSubject.next(user);
      return { success: true, user };
    }
    
    return { success: false, error: 'Credenciales inválidas' };
  }

  async register(userData: Omit<User, 'id'>): Promise<{ success: boolean; user?: User; error?: string }> {
    await this.ensureStorageInit();
    const users: User[] = await this.storage.get('users') || [];
    
    // Verificar si el RUT ya existe
    if (users.find(u => u.rut === userData.rut)) {
      return { success: false, error: 'El RUT ya está registrado' };
    }
    
    // Crear nuevo usuario
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      role: 'patient'
    };
    
    users.push(newUser);
    await this.storage.set('users', users);
    
    return { success: true, user: newUser };
  }

  async logout(): Promise<void> {
    await this.ensureStorageInit();
    await this.storage.remove('currentUser');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === 'admin';
  }

  private async ensureStorageInit(): Promise<void> {
    if (!this.storageInitialized) {
      await this.init();
    }
  }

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
}
