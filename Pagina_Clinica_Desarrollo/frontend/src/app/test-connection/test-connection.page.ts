import { Component, OnInit } from '@angular/core';
import { BackendAuthService } from '../services/backend-auth.service';
import { BackendAppointmentsService } from '../services/backend-appointments.service';
import { BackendDoctorsService } from '../services/backend-doctors.service';
import { BackendSpecialtiesService } from '../services/backend-specialties.service';

@Component({
  selector: 'app-test-connection',
  templateUrl: './test-connection.page.html',
  styleUrls: ['./test-connection.page.scss'],
})
export class TestConnectionPage implements OnInit {
  
  connectionStatus = {
    backend: '⏳ Probando...',
    auth: '⏳ Esperando login...',
    appointments: '⏳ Esperando auth...',
    doctors: '⏳ Esperando auth...',
    specialties: '⏳ Esperando auth...'
  };

  testResults: any = {};

  constructor(
    private backendAuth: BackendAuthService,
    private backendAppointments: BackendAppointmentsService,
    private backendDoctors: BackendDoctorsService,
    private backendSpecialties: BackendSpecialtiesService
  ) {}

  ngOnInit() {
    this.testBackendConnection();
  }

  /**
   * Prueba la conexión con el backend
   */
  testBackendConnection() {
    fetch('http://localhost:8000/')
      .then(res => res.json())
      .then(data => {
        this.connectionStatus.backend = '✅ Backend conectado: ' + JSON.stringify(data);
        console.log('✅ Backend responde:', data);
      })
      .catch(err => {
        this.connectionStatus.backend = '❌ Backend NO disponible: ' + err.message;
        console.error('❌ Error conectando al backend:', err);
      });
  }

  /**
   * Prueba el login con credenciales de prueba
   */
  testLogin() {
    const testRut = '11.111.111-1';
    const testPassword = 'paciente123';

    this.connectionStatus.auth = '⏳ Iniciando sesión...';
    
    this.backendAuth.login(testRut, testPassword).subscribe({
      next: (response) => {
        this.connectionStatus.auth = '✅ Login exitoso';
        this.testResults.token = response.access_token.substring(0, 20) + '...';
        console.log('✅ Login exitoso:', response);
        
        // Probar otros endpoints después del login
        this.testOtherEndpoints();
      },
      error: (err) => {
        this.connectionStatus.auth = '❌ Error en login: ' + err.message;
        console.error('❌ Error en login:', err);
      }
    });
  }

  /**
   * Prueba los demás endpoints después de autenticarse
   */
  testOtherEndpoints() {
    // Test appointments
    this.connectionStatus.appointments = '⏳ Obteniendo citas...';
    this.backendAppointments.getAppointments().subscribe({
      next: (appointments) => {
        this.connectionStatus.appointments = `✅ ${appointments.length} citas obtenidas`;
        this.testResults.appointments = appointments;
        console.log('✅ Citas:', appointments);
      },
      error: (err) => {
        this.connectionStatus.appointments = '❌ Error: ' + err.message;
        console.error('❌ Error obteniendo citas:', err);
      }
    });

    // Test doctors
    this.connectionStatus.doctors = '⏳ Obteniendo doctores...';
    this.backendDoctors.getDoctors().subscribe({
      next: (doctors) => {
        this.connectionStatus.doctors = `✅ ${doctors.length} doctores obtenidos`;
        this.testResults.doctors = doctors;
        console.log('✅ Doctores:', doctors);
      },
      error: (err) => {
        this.connectionStatus.doctors = '❌ Error: ' + err.message;
        console.error('❌ Error obteniendo doctores:', err);
      }
    });

    // Test specialties
    this.connectionStatus.specialties = '⏳ Obteniendo especialidades...';
    this.backendSpecialties.getSpecialties().subscribe({
      next: (specialties) => {
        this.connectionStatus.specialties = `✅ ${specialties.length} especialidades obtenidas`;
        this.testResults.specialties = specialties;
        console.log('✅ Especialidades:', specialties);
      },
      error: (err) => {
        this.connectionStatus.specialties = '❌ Error: ' + err.message;
        console.error('❌ Error obteniendo especialidades:', err);
      }
    });
  }
}
