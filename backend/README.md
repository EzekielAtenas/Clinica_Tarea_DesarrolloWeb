# 🏥 Sistema de Citas Médicas - Backend API

## 📋 Descripción

API REST completa desarrollada con **FastAPI** para el Sistema de Citas Médicas del Consultorio de Barrio. Incluye autenticación JWT, gestión de usuarios (pacientes y administradores), citas médicas, doctores y especialidades.

## 🎯 Características

✅ **Autenticación JWT** con bcrypt para seguridad de contraseñas  
✅ **SQLAlchemy 2.0** con AsyncSession para operaciones asíncronas  
✅ **Alembic** para migraciones de base de datos  
✅ **PostgreSQL** como base de datos relacional  
✅ **Docker** y Docker Compose para deployment  
✅ **Documentación automática** con Swagger UI y ReDoc  
✅ **Validaciones robustas** con Pydantic  
✅ **CORS configurado** para integración con frontend Ionic  
✅ **Roles y permisos** (Paciente y Administrador)  

---

## 🏗️ Arquitectura del Proyecto

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # Aplicación principal FastAPI
│   ├── models.py            # Modelos SQLAlchemy (User, Appointment, Doctor, Specialty)
│   ├── schemas.py           # Schemas Pydantic para validación
│   ├── database.py          # Configuración de base de datos async
│   ├── auth.py              # Sistema de autenticación JWT
│   ├── core/
│   │   ├── __init__.py
│   │   └── config.py        # Configuración centralizada
│   └── routers/
│       ├── __init__.py
│       ├── auth.py          # Endpoints de autenticación
│       ├── appointments.py  # CRUD de citas
│       ├── doctors.py       # CRUD de doctores
│       └── specialties.py   # CRUD de especialidades
├── alembic/
│   ├── env.py               # Configuración Alembic async
│   ├── script.py.mako       # Template para migraciones
│   └── versions/            # Migraciones generadas
├── alembic.ini              # Configuración Alembic
├── docker-compose.yml       # Orquestación Docker
├── Dockerfile               # Imagen Docker del backend
├── requirements.txt         # Dependencias Python
├── .env                     # Variables de entorno (local)
├── .env.example             # Template de variables de entorno
└── README.md                # Esta documentación
```

---

## 📊 Modelo de Datos

### Entidades Principales

#### 1. **User** (Usuario)
- `id`: Integer (PK)
- `name`: String(100)
- `rut`: String(12) - Único
- `email`: String(255) - Único
- `hashed_password`: String(255)
- `role`: Enum (patient, admin)
- `is_active`: Boolean
- `created_at`: DateTime
- `updated_at`: DateTime
- **Relaciones**: 1:N con Appointments

#### 2. **Specialty** (Especialidad Médica)
- `id`: Integer (PK)
- `name`: String(100) - Único
- `description`: Text
- `is_active`: Boolean
- `created_at`: DateTime
- **Relaciones**: 1:N con Doctors

#### 3. **Doctor** (Doctor/Médico)
- `id`: Integer (PK)
- `name`: String(100)
- `rut`: String(12) - Único
- `specialty_id`: Integer (FK → Specialty)
- `email`: String(255)
- `phone`: String(20)
- `is_active`: Boolean
- `created_at`: DateTime
- **Relaciones**: N:1 con Specialty, 1:N con Appointments

#### 4. **Appointment** (Cita Médica)
- `id`: Integer (PK)
- `patient_id`: Integer (FK → User)
- `doctor_id`: Integer (FK → Doctor)
- `date`: String (YYYY-MM-DD)
- `time`: String (HH:MM)
- `status`: Enum (confirmed, cancelled, completed, pending)
- `notes`: Text
- `created_at`: DateTime
- `updated_at`: DateTime
- **Relaciones**: N:1 con User, N:1 con Doctor

### Diagrama ER

```
┌─────────────┐       ┌──────────────┐       ┌─────────────┐
│    User     │       │  Appointment │       │   Doctor    │
├─────────────┤       ├──────────────┤       ├─────────────┤
│ id (PK)     │──1:N──│ id (PK)      │──N:1──│ id (PK)     │
│ name        │       │ patient_id   │       │ name        │
│ rut         │       │ doctor_id    │       │ rut         │
│ email       │       │ date         │       │ specialty_id│
│ password    │       │ time         │       │ email       │
│ role        │       │ status       │       │ phone       │
│ is_active   │       │ notes        │       │ is_active   │
└─────────────┘       └──────────────┘       └─────────────┘
                                                     │
                                                   N:1
                                                     │
                                             ┌──────────────┐
                                             │  Specialty   │
                                             ├──────────────┤
                                             │ id (PK)      │
                                             │ name         │
                                             │ description  │
                                             │ is_active    │
                                             └──────────────┘
```

---

## 🚀 Endpoints de la API

### 🔐 Autenticación (`/auth`)

| Método | Endpoint | Descripción | Auth | Rol |
|--------|----------|-------------|------|-----|
| POST | `/auth/register` | Registrar nuevo usuario | ❌ | - |
| POST | `/auth/login` | Iniciar sesión (obtener token JWT) | ❌ | - |
| GET | `/auth/me` | Obtener información del usuario actual | ✅ | Todos |
| POST | `/auth/logout` | Cerrar sesión (validar token) | ✅ | Todos |

#### Ejemplo: Login

**Request:**
```bash
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "rut": "11.111.111-1",
    "password": "paciente123"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

#### Ejemplo: Registro

**Request:**
```bash
curl -X POST "http://localhost:8000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Juan Pérez",
    "rut": "12.345.678-9",
    "email": "juan@example.com",
    "password": "mipassword123",
    "role": "patient"
  }'
```

---

### 📅 Citas Médicas (`/appointments`)

| Método | Endpoint | Descripción | Auth | Rol |
|--------|----------|-------------|------|-----|
| GET | `/appointments/` | Listar citas (paciente: solo suyas, admin: todas) | ✅ | Todos |
| GET | `/appointments/{id}` | Obtener cita por ID | ✅ | Todos |
| POST | `/appointments/` | Crear nueva cita | ✅ | Todos |
| PUT | `/appointments/{id}` | Actualizar cita | ✅ | Todos |
| DELETE | `/appointments/{id}` | Eliminar cita | ✅ | Todos |

#### Ejemplo: Crear Cita

**Request:**
```bash
curl -X POST "http://localhost:8000/appointments/" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "doctor_id": 1,
    "date": "2025-12-01",
    "time": "10:30",
    "notes": "Consulta de control"
  }'
```

---

### 👨‍⚕️ Doctores (`/doctors`)

| Método | Endpoint | Descripción | Auth | Rol |
|--------|----------|-------------|------|-----|
| GET | `/doctors/` | Listar doctores | ✅ | Todos |
| GET | `/doctors/{id}` | Obtener doctor por ID | ✅ | Todos |
| POST | `/doctors/` | Crear doctor | ✅ | Admin |
| PUT | `/doctors/{id}` | Actualizar doctor | ✅ | Admin |
| DELETE | `/doctors/{id}` | Eliminar doctor | ✅ | Admin |

---

### 🏥 Especialidades (`/specialties`)

| Método | Endpoint | Descripción | Auth | Rol |
|--------|----------|-------------|------|-----|
| GET | `/specialties/` | Listar especialidades | ✅ | Todos |
| GET | `/specialties/{id}` | Obtener especialidad por ID | ✅ | Todos |
| POST | `/specialties/` | Crear especialidad | ✅ | Admin |
| PUT | `/specialties/{id}` | Actualizar especialidad | ✅ | Admin |
| DELETE | `/specialties/{id}` | Eliminar especialidad | ✅ | Admin |

---

## 🐳 Despliegue con Docker

### Requisitos Previos

- Docker Desktop instalado
- Docker Compose

### Paso 1: Clonar el proyecto

```bash
cd c:\Users\olmed\OneDrive\Escritorio\Actividad\TrabajoDwm1-master\backend
```

### Paso 2: Configurar variables de entorno

El archivo `.env` ya está creado con valores por defecto. Puedes modificarlo si necesitas:

```env
DATABASE_URL=postgresql+asyncpg://medico_user:medico_password@db:5432/sistema_citas_db
SECRET_KEY=super_secret_key_change_in_production
POSTGRES_USER=medico_user
POSTGRES_PASSWORD=medico_password
POSTGRES_DB=sistema_citas_db
```

### Paso 3: Levantar los contenedores

```bash
docker-compose up -d
```

Este comando:
1. ✅ Descarga las imágenes de PostgreSQL y Python
2. ✅ Construye la imagen del backend
3. ✅ Inicia PostgreSQL en el puerto 5432
4. ✅ Ejecuta migraciones de Alembic automáticamente
5. ✅ Inicia el backend en http://localhost:8000

### Paso 4: Verificar que está funcionando

Accede a:
- **API**: http://localhost:8000
- **Documentación Swagger**: http://localhost:8000/docs
- **Documentación ReDoc**: http://localhost:8000/redoc

### Comandos útiles Docker

```bash
# Ver logs del backend
docker-compose logs -f backend

# Ver logs de PostgreSQL
docker-compose logs -f db

# Detener los servicios
docker-compose down

# Detener y eliminar volúmenes (base de datos)
docker-compose down -v

# Reconstruir el backend después de cambios
docker-compose up -d --build backend
```

---

## 🔄 Migraciones con Alembic

### ¿Qué es Alembic?

Alembic es una herramienta de migraciones de base de datos para SQLAlchemy. Permite versionar y aplicar cambios en el esquema de la base de datos de forma controlada.

### Generar una nueva migración

Cuando modificas los modelos en `app/models.py`:

```bash
# Opción 1: Dentro del contenedor Docker (recomendado)
docker-compose exec backend alembic revision --autogenerate -m "Descripción del cambio"

# Opción 2: En local (si tienes Python instalado)
alembic revision --autogenerate -m "Descripción del cambio"
```

Esto crea un archivo en `alembic/versions/` con los cambios detectados.

### Aplicar migraciones

```bash
# Dentro de Docker
docker-compose exec backend alembic upgrade head

# En local
alembic upgrade head
```

### Ver historial de migraciones

```bash
docker-compose exec backend alembic history

# Ver migración actual
docker-compose exec backend alembic current
```

### Revertir migraciones

```bash
# Revertir una migración
docker-compose exec backend alembic downgrade -1

# Revertir a una versión específica
docker-compose exec backend alembic downgrade <revision_id>
```

### Ejemplo completo: Agregar un campo

1. **Modificar el modelo** en `app/models.py`:
```python
class User(Base):
    # ... campos existentes ...
    phone: Mapped[Optional[str]] = mapped_column(String(20))
```

2. **Generar migración**:
```bash
docker-compose exec backend alembic revision --autogenerate -m "Add phone field to User"
```

3. **Aplicar migración**:
```bash
docker-compose exec backend alembic upgrade head
```

---

## 🔧 Configuración y Variables de Entorno

### Archivo `.env`

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `DATABASE_URL` | URL de conexión a PostgreSQL | `postgresql+asyncpg://...` |
| `POSTGRES_USER` | Usuario de PostgreSQL | `medico_user` |
| `POSTGRES_PASSWORD` | Contraseña de PostgreSQL | `medico_password` |
| `POSTGRES_DB` | Nombre de la base de datos | `sistema_citas_db` |
| `SECRET_KEY` | Clave secreta para JWT | `super_secret_key_...` |
| `ALGORITHM` | Algoritmo de encriptación JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Duración del token JWT | `30` |
| `CORS_ORIGINS` | Orígenes permitidos para CORS | `http://localhost:8100,...` |

---

## 📱 Integración con Frontend Ionic

### Configurar la URL del backend en Ionic

Edita el archivo de entorno en tu proyecto Ionic:

**`ionic-app/src/environments/environment.ts`**:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000',  // Backend FastAPI
  // ... otras configuraciones
};
```

### Ejemplo: Servicio de Autenticación en Ionic

**`ionic-app/src/app/services/backend-auth.service.ts`**:
```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BackendAuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  // Login
  login(rut: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { rut, password });
  }

  // Registro
  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  // Obtener usuario actual
  getCurrentUser(token: string): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get(`${this.apiUrl}/me`, { headers });
  }
}
```

### Ejemplo: Servicio de Citas en Ionic

**`ionic-app/src/app/services/appointments.service.ts`**:
```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AppointmentsService {
  private apiUrl = `${environment.apiUrl}/appointments`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // Listar citas
  getAppointments(): Observable<any> {
    return this.http.get(this.apiUrl, { headers: this.getHeaders() });
  }

  // Crear cita
  createAppointment(appointmentData: any): Observable<any> {
    return this.http.post(this.apiUrl, appointmentData, {
      headers: this.getHeaders()
    });
  }

  // Actualizar cita
  updateAppointment(id: number, appointmentData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, appointmentData, {
      headers: this.getHeaders()
    });
  }

  // Eliminar cita
  deleteAppointment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }
}
```

### Guard de Autenticación

**`ionic-app/src/app/guards/auth.guard.ts`**:
```typescript
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean {
    const token = localStorage.getItem('access_token');
    if (token) {
      return true;
    }
    this.router.navigate(['/login']);
    return false;
  }
}
```

### Interceptor para el Token JWT

**`ionic-app/src/app/interceptors/auth.interceptor.ts`**:
```typescript
import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('access_token');
    
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    
    return next.handle(request);
  }
}
```

**Registrar el interceptor en `app.module.ts`**:
```typescript
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './interceptors/auth.interceptor';

@NgModule({
  // ...
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ]
})
export class AppModule { }
```

---

## 🧪 Pruebas con Swagger UI

1. Accede a http://localhost:8000/docs
2. Haz clic en "POST /auth/login"
3. Haz clic en "Try it out"
4. Ingresa credenciales de prueba:
   ```json
   {
     "rut": "11.111.111-1",
     "password": "paciente123"
   }
   ```
5. Copia el `access_token` devuelto
6. Haz clic en el botón "Authorize" (arriba a la derecha)
7. Ingresa: `Bearer <tu_token_aqui>`
8. Ahora puedes probar los endpoints protegidos

---

## 🔒 Decisiones Técnicas

### 1. **SQLAlchemy 2.0 con AsyncSession**
- **Razón**: Mejor rendimiento con operaciones asíncronas
- **Beneficio**: La aplicación puede manejar más solicitudes concurrentes

### 2. **JWT para autenticación**
- **Razón**: Stateless, escalable, compatible con aplicaciones móviles
- **Beneficio**: No requiere sesiones del lado del servidor

### 3. **Bcrypt para contraseñas**
- **Razón**: Algoritmo robusto contra ataques de fuerza bruta
- **Beneficio**: Seguridad de las contraseñas de los usuarios

### 4. **PostgreSQL**
- **Razón**: Base de datos relacional robusta y open-source
- **Beneficio**: ACID compliance, relaciones complejas, escalabilidad

### 5. **Docker Compose**
- **Razón**: Facilita el deployment y la replicabilidad del entorno
- **Beneficio**: Cualquiera puede levantar el proyecto con un comando

### 6. **Alembic para migraciones**
- **Razón**: Estándar de facto para SQLAlchemy
- **Beneficio**: Versionado de esquema de BD, rollback seguro

---

## 📚 Recursos Adicionales

- [Documentación FastAPI](https://fastapi.tiangolo.com/)
- [SQLAlchemy 2.0](https://docs.sqlalchemy.org/en/20/)
- [Alembic](https://alembic.sqlalchemy.org/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [JWT](https://jwt.io/)
- [Docker](https://docs.docker.com/)

---

## 👨‍💻 Desarrollo Local (sin Docker)

Si prefieres ejecutar el backend sin Docker:

### 1. Crear entorno virtual

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate  # Windows
```

### 2. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 3. Configurar PostgreSQL local

Instala PostgreSQL y crea la base de datos:

```sql
CREATE DATABASE sistema_citas_db;
CREATE USER medico_user WITH PASSWORD 'medico_password';
GRANT ALL PRIVILEGES ON DATABASE sistema_citas_db TO medico_user;
```

### 4. Actualizar `.env`

```env
DATABASE_URL=postgresql+asyncpg://medico_user:medico_password@localhost:5432/sistema_citas_db
```

### 5. Ejecutar migraciones

```bash
alembic upgrade head
```

### 6. Iniciar el servidor

```bash
uvicorn app.main:app --reload
```

---

## ✅ Checklist de Entrega

- [x] Backend FastAPI con estructura profesional
- [x] Autenticación JWT con bcrypt
- [x] Modelos SQLAlchemy 2.0 (User, Appointment, Doctor, Specialty)
- [x] Schemas Pydantic con validaciones
- [x] Endpoints CRUD completos
- [x] Alembic configurado con autogenerate
- [x] Dockerfile y docker-compose.yml
- [x] Documentación técnica completa
- [x] Ejemplos de integración con Ionic
- [x] Variables de entorno configuradas

---

## 📧 Contacto

**Proyecto**: Sistema de Citas Médicas  
**Asignatura**: Desarrollo Web y Móvil  
**Institución**: Consultorio de Barrio  

---

**🎉 ¡Backend completamente funcional y listo para integración con Ionic!**
