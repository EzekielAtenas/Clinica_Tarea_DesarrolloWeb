# 🏥 Sistema de Citas Médicas - Consultorio de Barrio

Sistema completo de gestión de citas médicas con autenticación por roles, gestión de especialidades y pacientes. Desarrollado con **FastAPI** (backend), **Ionic/Angular** (frontend web) y **React Native/Expo** (aplicación móvil).

## ✨ Características Principales

### Backend & Web
- ✅ **Autenticación JWT** - Login seguro por RUT
- ✅ **Roles de Usuario** - Paciente, Doctor, Administrador
- ✅ **Gestión de Citas** - CRUD completo de citas médicas
- ✅ **Gestión de Doctores** - Crear, editar, eliminar doctores
- ✅ **Gestión de Especialidades** - CRUD de especialidades
- ✅ **Gestión de Usuarios** - Administrador puede eliminar cuentas
- ✅ **Conversión de Pacientes a Doctores** - Flujo automático de conversión
- ✅ **API REST** - Endpoints documentados en `/docs`
- ✅ **Base de Datos PostgreSQL** - Con migraciones automáticas
- ✅ **Dockerizado** - Fácil deployment

### Aplicación Móvil (NUEVA) 📱
- ✅ **Autenticación Social** - Login con Google usando Firebase
- ✅ **React Native + Expo** - Framework móvil multiplataforma
- ✅ **Gestión de Citas** - Ver, crear y eliminar citas desde el móvil
- ✅ **Navegación Protegida** - Rutas protegidas con Expo Router
- ✅ **Persistencia Segura** - Tokens almacenados con SecureStore
- ✅ **Interceptores HTTP** - Manejo automático de JWT
- ✅ **Compilación APK** - Build con Expo EAS para Android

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
Pagina_Clinica_Desarrollo/
├── backend/                    # API REST
│   ├── app/
│   │   ├── main.py            # Aplicación FastAPI
│   │   ├── models.py          # Modelos ORM
│   │   ├── schemas.py         # Esquemas Pydantic
│   │   ├── database.py        # Configuración BD
│   │   ├── auth.py            # Autenticación JWT
│   │   ├── clean_database.py  # Script de limpieza
│   │   ├── routers/           # Endpoints
│   │   │   ├── auth.py        # ← Nuevo endpoint /firebase-login
│   │   │   ├── doctors.py
│   │   │   ├── appointments.py
│   │   │   ├── specialties.py
│   │   │   └── users.py
│   │   └── core/              # Configuración
│   ├── alembic/               # Migraciones
│   ├── docker-compose.yml
│   ├── Dockerfile
│   ├── requirements.txt
│   └── README.md
│
├── frontend/                   # Ionic/Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── pages/         # Páginas
│   │   │   ├── services/      # Servicios HTTP
│   │   │   └── app.module.ts
│   │   ├── environments/
│   │   ├── theme/
│   │   └── main.ts
│
├── mobile/                     # 📱 APLICACIÓN MÓVIL (NUEVO)
│   ├── app/                   # Pantallas (Expo Router)
│   │   ├── (tabs)/            # Rutas protegidas
│   │   │   ├── _layout.tsx
│   │   │   └── index.tsx      # Home - Lista de citas
│   │   ├── appointment/
│   │   │   ├── [id].tsx       # Detalle de cita
│   │   │   └── create.tsx     # Crear cita
│   │   ├── _layout.tsx        # Layout raíz
│   │   ├── index.tsx          # Redirección inicial
│   │   └── login.tsx          # Login con Google
│   ├── src/
│   │   ├── components/        # Componentes reutilizables
│   │   ├── config/            # Firebase, API, Google
│   │   ├── contexts/          # AuthContext
│   │   ├── services/          # API, Firebase Auth
│   │   └── types/             # TypeScript types
│   ├── .env.example           # Variables de entorno
│   ├── app.json               # Configuración Expo
│   ├── eas.json               # Configuración EAS Build
│   ├── package.json
│   ├── tsconfig.json
│   ├── README.md              # ← Documentación completa
│   ├── ARQUITECTURA_TECNICA.md # ← Documento técnico
│   └── QUICK_START.md         # ← Guía rápida
│   ├── package.json
│   ├── angular.json
│   ├── ionic.config.json
│   └── README.md
│
└── .gitignore
```

## 🚀 Instalación y Ejecución

### Con Docker (Recomendado)

```bash
# Backend + PostgreSQL
cd backend
docker-compose up -d

# Poblar BD con datos de prueba
docker-compose exec backend python -m app.clean_database

# Frontend (otra terminal)
cd frontend
npm install
npm start
```

**Acceso:**
- 🌐 Frontend: http://localhost:4300
- 📡 Backend: http://localhost:8000
- 📚 Docs: http://localhost:8000/docs

### Sin Docker (Desarrollo Local)

#### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

#### Frontend
```bash
cd frontend
npm install
npm start
```

## 📝 Credenciales de Prueba

| Rol | RUT | Contraseña |
|-----|-----|-----------|
| 👤 Paciente | `11.111.111-1` | `paciente123` |
| 👨‍💼 Admin | `22.222.222-2` | `admin123` |
| 👨‍⚕️ Doctor | `44.444.444-4` | `doctor123` |
| 👩‍⚕️ Doctor | `55.555.555-5` | `doctor123` |

## 📡 API Endpoints Principales

**Base URL:** `http://localhost:8000/api/v1`

### Autenticación
```
POST   /auth/login              # Login
POST   /auth/register           # Registro
```

### Doctores
```
GET    /doctors                 # Listar
POST   /doctors                 # Crear (admin)
DELETE /doctors/{id}            # Eliminar (admin)
```

### Citas
```
GET    /appointments            # Listar propias
POST   /appointments            # Crear
PUT    /appointments/{id}       # Actualizar
DELETE /appointments/{id}       # Cancelar
```

### Usuarios
```
DELETE /users/rut/{rut}         # Eliminar (admin)
```

📚 **Documentación completa:** http://localhost:8000/docs

## 🔐 Características de Seguridad

- ✅ JWT Token en localStorage
- ✅ Protección de endpoints por rol
- ✅ Contraseñas hasheadas (bcrypt)
- ✅ Validación de RUT chileno
- ✅ CORS configurado
- ✅ Validación Pydantic

## 🎯 Funcionalidades Implementadas

### Admin
- Crear/eliminar doctores
- Convertir pacientes a doctores
- Gestionar especialidades
- Eliminar usuarios
- Ver todas las citas

### Doctor
- Ver citas propias
- Información de pacientes
- Actualizar perfil

### Paciente
- Agendar citas
- Ver citas propias
- Cancelar citas
- Ver doctores disponibles

## 🐛 Troubleshooting

| Problema | Solución |
|----------|----------|
| Error 404 en login | Verificar backend en puerto 8000 |
| Error de conexión BD | Verificar PostgreSQL/Docker |
| CORS error | Configurar en `main.py` |
| Puerto ocupado | Cambiar en `docker-compose.yml` |

## 📚 Documentación Adicional

- **Backend:** `backend/README.md`
- **Frontend:** `frontend/README.md`

## 📄 Licencia

Proyecto educativo - Gestión de citas clínicas

---

**Última actualización:** Noviembre 2025
