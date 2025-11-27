# 🏥 Sistema de Citas Médicas - Consultorio de Barrio

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688.svg)](https://fastapi.tiangolo.com/)
[![Angular](https://img.shields.io/badge/Angular-17-red.svg)](https://angular.io/)
[![React Native](https://img.shields.io/badge/React%20Native-0.74-61dafb.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-51-000020.svg)](https://expo.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Sistema completo de gestión de citas médicas **full-stack** con autenticación por roles, gestión de especialidades y pacientes. Desarrollado con **FastAPI** (backend), **Ionic/Angular** (frontend web) y **React Native/Expo** (aplicación móvil).

## 🎯 Descripción General

Plataforma integral para la gestión de citas médicas en consultorios de barrio, que permite a pacientes agendar citas, a doctores gestionar sus horarios, y a administradores controlar todo el sistema desde una interfaz web o móvil.

## ✨ Características Principales

### 🖥️ Backend & Web
- ✅ **Autenticación JWT** - Login seguro por RUT chileno
- ✅ **Sistema de Roles** - Paciente, Doctor, Administrador
- ✅ **Gestión de Citas** - CRUD completo de citas médicas
- ✅ **Gestión de Doctores** - Crear, editar, eliminar doctores y especialidades
- ✅ **Panel de Administración** - Control total del sistema
- ✅ **Conversión de Usuarios** - Convertir pacientes a doctores
- ✅ **API REST** - Endpoints documentados con Swagger UI en `/docs`
- ✅ **Base de Datos PostgreSQL** - Con migraciones automáticas (Alembic)
- ✅ **Dockerizado** - Fácil deployment con Docker Compose
- ✅ **Datos de Prueba** - Script de seed con usuarios de ejemplo

### 📱 Aplicación Móvil
- ✅ **Autenticación Social** - Login con Google usando Firebase
- ✅ **React Native + Expo** - Framework móvil multiplataforma
- ✅ **Gestión de Citas** - Ver, crear y eliminar citas desde el móvil
- ✅ **Navegación Protegida** - Rutas protegidas con Expo Router
- ✅ **Persistencia Segura** - Tokens almacenados con SecureStore
- ✅ **Interceptores HTTP** - Manejo automático de JWT
- ✅ **Build APK/AAB** - Compilación con Expo EAS Build para Android
- ✅ **UX Moderna** - Interfaz intuitiva y responsiva

## 🛠️ Stack Tecnológico

### Backend
- **FastAPI** - Framework web rápido y moderno
- **Python 3.11** - Lenguaje de programación
- **PostgreSQL** - Base de datos relacional
- **SQLAlchemy 2.0** - ORM asincrónico
- **Pydantic** - Validación de datos
- **JWT** - Autenticación segura
- **Alembic** - Migraciones de base de datos
- **Docker** - Containerización

### Frontend Web
- **Ionic 7.5** - Framework mobile/web
- **Angular 17** - Framework principal
- **TypeScript 5.2** - Lenguaje tipado
- **RxJS** - Programación reactiva
- **Capacitor** - Apps nativas

### Aplicación Móvil 📱
- **React Native 0.74** - Framework móvil
- **Expo ~51.0** - Entorno de desarrollo y build
- **Expo Router ~3.5** - Navegación basada en archivos
- **TypeScript 5.3** - Tipado estático
- **Firebase 10.7** - Autenticación con Google
- **Axios 1.6** - Cliente HTTP
- **EAS Build** - Compilación de APK/AAB

## 📁 Estructura del Proyecto

```
📦 Pagina_Clinica_Desarrollo/
│
├── 🔧 backend/                         # API REST con FastAPI
│   ├── app/
│   │   ├── main.py                     # Aplicación FastAPI principal
│   │   ├── models.py                   # Modelos SQLAlchemy (User, Doctor, Appointment)
│   │   ├── schemas.py                  # Esquemas Pydantic para validación
│   │   ├── database.py                 # Configuración de PostgreSQL
│   │   ├── auth.py                     # Sistema de autenticación JWT
│   │   ├── seed_data.py                # Datos de prueba iniciales
│   │   ├── clean_database.py           # Script de limpieza de BD
│   │   ├── routers/                    # Endpoints organizados por dominio
│   │   │   ├── auth.py                 # Login, registro, Firebase auth
│   │   │   ├── doctors.py              # CRUD de doctores
│   │   │   ├── appointments.py         # CRUD de citas médicas
│   │   │   ├── specialties.py          # CRUD de especialidades
│   │   │   └── users.py                # Gestión de usuarios
│   │   └── core/
│   │       └── config.py               # Configuración centralizada
│   ├── alembic/                        # Sistema de migraciones
│   │   ├── versions/                   # Versiones de migraciones
│   │   └── env.py                      # Configuración Alembic
│   ├── docker-compose.yml              # Orquestación Docker
│   ├── Dockerfile                      # Imagen Docker del backend
│   ├── requirements.txt                # Dependencias Python
│   ├── .env                            # Variables de entorno
│   └── README.md                       # Documentación del backend
│
├── 🌐 frontend/                        # Aplicación Web con Ionic/Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── pages/                  # Páginas de la aplicación
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   ├── home/
│   │   │   │   ├── appointments/
│   │   │   │   ├── doctors/
│   │   │   │   └── admin/
│   │   │   ├── services/               # Servicios HTTP
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── appointment.service.ts
│   │   │   │   └── doctor.service.ts
│   │   │   ├── guards/                 # Protección de rutas
│   │   │   ├── interceptors/           # HTTP interceptors
│   │   │   ├── models/                 # Interfaces TypeScript
│   │   │   └── app.module.ts
│   │   ├── environments/               # Variables de entorno
│   │   ├── theme/                      # Estilos globales
│   │   └── main.ts
│   ├── package.json
│   ├── angular.json
│   ├── ionic.config.json
│   ├── capacitor.config.ts
│   └── README.md                       # Documentación del frontend
│
└── 📱 mobile/                          # Aplicación Móvil con React Native/Expo
    ├── app/                            # Pantallas (Expo Router)
    │   ├── (tabs)/                     # Rutas protegidas con tabs
    │   │   ├── _layout.tsx
    │   │   └── index.tsx               # Home - Lista de citas
    │   ├── appointment/
    │   │   ├── [id].tsx                # Detalle de cita
    │   │   └── create.tsx              # Crear nueva cita
    │   ├── _layout.tsx                 # Layout raíz con AuthProvider
    │   ├── index.tsx                   # Redirección inicial
    │   └── login.tsx                   # Login con Google
    ├── src/
    │   ├── components/                 # Componentes reutilizables
    │   │   ├── AppointmentCard.tsx
    │   │   └── LoadingSpinner.tsx
    │   ├── config/
    │   │   ├── firebase.config.ts      # Configuración Firebase
    │   │   ├── api.config.ts           # Base URL del backend
    │   │   └── google.config.ts        # OAuth Google
    │   ├── contexts/
    │   │   └── AuthContext.tsx         # Context de autenticación
    │   ├── services/
    │   │   ├── api.service.ts          # Cliente Axios con interceptores
    │   │   ├── auth.service.ts         # Autenticación Firebase
    │   │   └── appointments.service.ts # API de citas
    │   └── types/
    │       └── index.ts                # TypeScript interfaces
    ├── assets/                         # Imágenes e íconos
    ├── .env.example                    # Template de variables de entorno
    ├── app.json                        # Configuración Expo
    ├── eas.json                        # Configuración EAS Build
    ├── google-services.json            # Configuración Firebase Android
    ├── package.json
    ├── tsconfig.json
    ├── README.md                       # 📖 Documentación completa
    ├── QUICK_START.md                  # 🚀 Guía rápida de inicio
    ├── ARQUITECTURA_TECNICA.md         # 📐 Documento técnico
    └── FIREBASE_SETUP.md               # 🔥 Setup de Firebase
```

## 🚀 Inicio Rápido

### Prerrequisitos

- **Node.js** 18+ ([Descargar](https://nodejs.org/))
- **Python** 3.11+ ([Descargar](https://python.org/))
- **Docker** y **Docker Compose** ([Descargar](https://docker.com/))
- **Expo CLI**: `npm install -g expo-cli` (para la app móvil)
- **EAS CLI**: `npm install -g eas-cli` (para compilar APK)

---

### 🐳 Opción 1: Con Docker (Recomendado)

#### 1️⃣ Backend + PostgreSQL

```bash
cd Pagina_Clinica_Desarrollo/backend
docker-compose up -d
```

#### 2️⃣ Poblar Base de Datos con datos de prueba

```bash
docker-compose exec backend python -m app.seed_data
```

#### 3️⃣ Frontend Web (otra terminal)

```bash
cd ../frontend
npm install
npm start
```

**✅ Acceso:**
- 🌐 **Frontend Web**: http://localhost:4300
- 📡 **Backend API**: http://localhost:8000
- 📚 **Documentación API**: http://localhost:8000/docs
- 🗄️ **PostgreSQL**: localhost:5432

---

### 💻 Opción 2: Sin Docker (Desarrollo Local)

#### 1️⃣ Backend

```bash
cd Pagina_Clinica_Desarrollo/backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# Linux/Mac:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tu configuración de PostgreSQL

# Ejecutar migraciones
alembic upgrade head

# Poblar datos de prueba
python -m app.seed_data

# Iniciar servidor
uvicorn app.main:app --reload --port 8000
```

#### 2️⃣ Frontend Web

```bash
cd ../frontend
npm install
npm start
```

El frontend se abrirá automáticamente en http://localhost:4300

---

### 📱 Opción 3: Aplicación Móvil

#### Requisitos adicionales:
- Cuenta de Expo
- Proyecto de Firebase configurado
- Google OAuth configurado

```bash
cd Pagina_Clinica_Desarrollo/mobile

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de Firebase y backend

# Iniciar en modo desarrollo
npx expo start

# Escanear QR con Expo Go app para probar en tu móvil
```

#### 📦 Compilar APK para Android:

```bash
# Login en Expo
eas login

# Configurar proyecto
eas build:configure

# Compilar APK
eas build --platform android --profile preview

# Compilar AAB para Google Play
eas build --platform android --profile production
```

📖 **Documentación completa de la app móvil:** [`mobile/README.md`](Pagina_Clinica_Desarrollo/mobile/README.md)

## 🔑 Credenciales de Prueba

### Frontend Web (Login por RUT)

| Rol | RUT | Contraseña | Descripción |
|-----|-----|-----------|-------------|
| 👤 **Paciente** | `11.111.111-1` | `paciente123` | Usuario estándar, puede agendar citas |
| 👨‍💼 **Administrador** | `22.222.222-2` | `admin123` | Control total del sistema |
| 👨‍⚕️ **Doctor** | `44.444.444-4` | `doctor123` | Dr. Juan Pérez - Cardiología |
| 👩‍⚕️ **Doctor** | `55.555.555-5` | `doctor123` | Dra. María González - Pediatría |

### Aplicación Móvil

- 🔐 **Login con Google**: Usa tu cuenta de Google personal
- 📱 El sistema creará automáticamente un usuario con rol de **paciente**
- ✅ Podrás ver y crear citas médicas desde el móvil

## 📡 API Endpoints Principales

**Base URL:** `http://localhost:8000/api/v1`

### 🔐 Autenticación
```http
POST   /auth/login              # Login con RUT y contraseña
POST   /auth/register           # Registro de nuevo usuario
POST   /auth/firebase-login     # Login con token de Firebase (móvil)
GET    /auth/me                 # Obtener usuario actual
```

### 👨‍⚕️ Doctores
```http
GET    /doctors                 # Listar todos los doctores activos
GET    /doctors/{id}            # Obtener doctor por ID
POST   /doctors                 # Crear doctor (admin)
PUT    /doctors/{id}            # Actualizar doctor (admin)
DELETE /doctors/{id}            # Eliminar doctor (admin)
```

### 📅 Citas Médicas
```http
GET    /appointments            # Listar citas del usuario actual
GET    /appointments/{id}       # Obtener cita por ID
POST   /appointments            # Crear nueva cita
PUT    /appointments/{id}       # Actualizar cita
DELETE /appointments/{id}       # Cancelar cita
```

### 🏥 Especialidades
```http
GET    /specialties             # Listar especialidades
POST   /specialties             # Crear especialidad (admin)
PUT    /specialties/{id}        # Actualizar especialidad (admin)
DELETE /specialties/{id}        # Eliminar especialidad (admin)
```

### 👥 Usuarios
```http
GET    /users                   # Listar usuarios (admin)
DELETE /users/rut/{rut}         # Eliminar usuario por RUT (admin)
POST   /users/convert-to-doctor # Convertir paciente a doctor (admin)
```

📚 **Documentación interactiva completa:** http://localhost:8000/docs  
📖 **ReDoc alternativa:** http://localhost:8000/redoc

## 🔐 Características de Seguridad

### Backend
- ✅ **JWT (JSON Web Tokens)** - Autenticación stateless con tokens firmados
- ✅ **Bcrypt** - Hashing de contraseñas con salt
- ✅ **CORS** - Configuración de orígenes permitidos
- ✅ **Validación Pydantic** - Validación automática de entrada de datos
- ✅ **Protección por Rol** - Middleware de autorización en endpoints
- ✅ **SQL Injection Protection** - ORM SQLAlchemy con prepared statements
- ✅ **Validación de RUT** - Algoritmo de validación de RUT chileno

### Frontend Web
- ✅ **Guards de Navegación** - Protección de rutas por rol
- ✅ **HTTP Interceptors** - Inyección automática de JWT en headers
- ✅ **LocalStorage Seguro** - Tokens almacenados con manejo de expiración
- ✅ **Sanitización de Inputs** - Protección contra XSS

### Aplicación Móvil
- ✅ **Firebase Authentication** - Autenticación robusta con Google
- ✅ **Expo SecureStore** - Almacenamiento encriptado de tokens en el dispositivo
- ✅ **Axios Interceptors** - Manejo automático de tokens y errores
- ✅ **Context API** - Gestión centralizada de estado de autenticación
- ✅ **OAuth 2.0** - Flujo seguro de autorización con Google

## 🎯 Funcionalidades por Rol

### 👨‍💼 Administrador
- ✅ Crear, editar y eliminar doctores
- ✅ Convertir pacientes a doctores
- ✅ Gestionar especialidades médicas
- ✅ Eliminar usuarios del sistema
- ✅ Ver todas las citas del sistema
- ✅ Acceso completo al panel de administración

### 👨‍⚕️ Doctor
- ✅ Ver lista de citas asignadas
- ✅ Acceder a información de pacientes
- ✅ Actualizar su perfil profesional
- ✅ Ver detalles de citas médicas

### 👤 Paciente
- ✅ Agendar nuevas citas médicas
- ✅ Ver historial de citas propias
- ✅ Cancelar citas agendadas
- ✅ Ver lista de doctores disponibles por especialidad
- ✅ Actualizar información personal

### 📱 Funcionalidades Móviles Adicionales
- ✅ Login con Google (Firebase Authentication)
- ✅ Gestión de citas desde dispositivo móvil
- ✅ Notificaciones push (configurables)
- ✅ Interfaz optimizada para pantallas táctiles

## 🐛 Troubleshooting

### Backend

| Problema | Causa | Solución |
|----------|-------|----------|
| ❌ Error 404 en `/api/v1/auth/login` | Backend no está corriendo | Verificar `docker-compose up` o `uvicorn` en puerto 8000 |
| ❌ Error de conexión a BD | PostgreSQL no está disponible | `docker-compose up -d` o verificar credenciales en `.env` |
| ❌ `ModuleNotFoundError: No module named 'app'` | Entorno virtual no activado | Activar venv: `.\venv\Scripts\Activate.ps1` |
| ❌ Alembic migration error | Versión de BD desactualizada | `alembic upgrade head` |

### Frontend Web

| Problema | Causa | Solución |
|----------|-------|----------|
| ❌ CORS error | Backend no permite origen | Verificar `origins` en `backend/app/main.py` |
| ❌ Puerto 4300 ocupado | Ionic corriendo en otro proceso | Cambiar puerto: `ng serve --port 4301` |
| ❌ `Cannot find module '@angular/core'` | Dependencias no instaladas | `npm install` |

### Aplicación Móvil

| Problema | Causa | Solución |
|----------|-------|----------|
| ❌ Firebase auth error | Configuración incorrecta | Verificar `firebase.config.ts` y `google-services.json` |
| ❌ Network error al crear cita | Backend no accesible | Usar IP local (no localhost) en `.env`: `API_URL=http://192.168.x.x:8000` |
| ❌ Google Sign-In no funciona | OAuth no configurado | Seguir `mobile/GOOGLE_OAUTH_MOBILE_SETUP.md` |
| ❌ EAS build failed | Credenciales incorrectas | Verificar `eas.json` y ejecutar `eas login` |

### General

💡 **Tip**: Siempre verifica los logs de cada componente:
- Backend: `docker-compose logs -f backend`
- Frontend: Consola del navegador (F12)
- Móvil: Terminal donde corre `expo start`

---

## 📚 Documentación Adicional

| Componente | Documentación |
|-----------|---------------|
| 🔧 **Backend API** | [`Pagina_Clinica_Desarrollo/backend/README.md`](Pagina_Clinica_Desarrollo/backend/README.md) |
| 🌐 **Frontend Web** | [`Pagina_Clinica_Desarrollo/frontend/README.md`](Pagina_Clinica_Desarrollo/frontend/README.md) |
| 📱 **App Móvil** | [`Pagina_Clinica_Desarrollo/mobile/README.md`](Pagina_Clinica_Desarrollo/mobile/README.md) |
| 🚀 **Guía Rápida Móvil** | [`Pagina_Clinica_Desarrollo/mobile/QUICK_START.md`](Pagina_Clinica_Desarrollo/mobile/QUICK_START.md) |
| 🔥 **Setup Firebase** | [`Pagina_Clinica_Desarrollo/mobile/FIREBASE_SETUP.md`](Pagina_Clinica_Desarrollo/mobile/FIREBASE_SETUP.md) |
| 📐 **Arquitectura Técnica** | [`Pagina_Clinica_Desarrollo/mobile/ARQUITECTURA_TECNICA.md`](Pagina_Clinica_Desarrollo/mobile/ARQUITECTURA_TECNICA.md) |

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Para cambios importantes:

1. Haz fork del proyecto
2. Crea una rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

## 👥 Autores

Proyecto desarrollado como parte del curso de Desarrollo Web.

---

## 🙏 Agradecimientos

- [FastAPI](https://fastapi.tiangolo.com/) - Framework backend
- [Ionic Framework](https://ionicframework.com/) - Framework web
- [Expo](https://expo.dev/) - Plataforma móvil
- [Firebase](https://firebase.google.com/) - Autenticación social

---

**📅 Última actualización:** Noviembre 2025  
**⭐ Si te gusta este proyecto, dale una estrella!**
