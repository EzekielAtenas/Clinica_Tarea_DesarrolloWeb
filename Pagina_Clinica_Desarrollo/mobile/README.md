# 📱 Aplicación Móvil - Clínica Citas Médicas

Aplicación móvil desarrollada con **React Native + Expo** para gestionar citas médicas con autenticación social mediante Firebase y Google Sign-In.

## 📋 Tabla de Contenidos

- [Características](#características)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración de Firebase](#configuración-de-firebase)
- [Configuración de Google Sign-In](#configuración-de-google-sign-in)
- [Configuración de Variables de Entorno](#configuración-de-variables-de-entorno)
- [Ejecución en Desarrollo](#ejecución-en-desarrollo)
- [Compilación con EAS Build](#compilación-con-eas-build)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Flujo de Autenticación](#flujo-de-autenticación)
- [API Endpoints](#api-endpoints)

---

## ✨ Características

- ✅ **Autenticación Social**: Login con Google usando Firebase Authentication
- ✅ **Gestión de Citas**: Ver, crear y eliminar citas médicas
- ✅ **Conexión con Backend**: Integración completa con API REST FastAPI
- ✅ **Navegación**: Expo Router con rutas protegidas
- ✅ **Manejo de Estado**: Context API para gestión global de autenticación
- ✅ **Persistencia**: Tokens almacenados de forma segura con SecureStore
- ✅ **Interceptores HTTP**: Manejo automático de JWT en todas las peticiones
- ✅ **UX/UI Moderna**: Componentes reutilizables y diseño responsivo
- ✅ **Compilación APK**: Generación de APK con Expo EAS Build

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React Native** 0.74.0
- **Expo** ~51.0.0
- **Expo Router** ~3.5.0 (navegación basada en archivos)
- **TypeScript** 5.3.3
- **Axios** 1.6.2 (cliente HTTP)

### Autenticación
- **Firebase** 10.7.1 (Authentication)
- **Expo Auth Session** (Google OAuth)
- **Expo Secure Store** (almacenamiento seguro de tokens)

### Build
- **EAS Build** (compilación de APK)
- **Expo CLI**

---

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

1. **Node.js** 18+ ([Descargar](https://nodejs.org/))
2. **npm** o **yarn**
3. **Expo CLI**:
   ```bash
   npm install -g expo-cli
   ```
4. **EAS CLI** (para compilar APK):
   ```bash
   npm install -g eas-cli
   ```
5. **Cuenta de Expo** ([Registrarse](https://expo.dev/signup))
6. **Cuenta de Firebase** ([Console](https://console.firebase.google.com/))
7. **Google Cloud Console** configurado ([Console](https://console.cloud.google.com/))

---

## 🚀 Instalación

### 1. Clonar el repositorio (o ubicarse en la carpeta mobile)

```bash
cd mobile
```

### 2. Instalar dependencias

```bash
npm install
```

---

## 🔥 Configuración de Firebase

### Paso 1: Crear Proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Click en **"Agregar proyecto"**
3. Ingresa el nombre: `clinica-citas-medicas`
4. Habilita Google Analytics (opcional)
5. Click en **"Crear proyecto"**

### Paso 2: Registrar App Web

1. En el Dashboard del proyecto, click en **"Agregar app"** → **Web**
2. Nombre de la app: `Clínica Mobile App`
3. Click en **"Registrar app"**
4. Copia las credenciales que aparecen (las necesitarás para el archivo `.env`)

### Paso 3: Habilitar Google Sign-In

1. En el menú lateral, ve a **Authentication** → **Sign-in method**
2. Click en **"Google"** → **"Habilitar"**
3. Ingresa un correo de soporte del proyecto
4. Click en **"Guardar"**

### Paso 4: Configurar Android App (para APK)

1. En Firebase Console, click en **"Agregar app"** → **Android**
2. **Nombre del paquete**: `com.clinica.citasmedicas` (debe coincidir con `app.json`)
3. **SHA-1** (obtenerlo con EAS):
   ```bash
   eas credentials
   ```
   Selecciona tu proyecto y copia el SHA-1
4. Descarga el archivo `google-services.json`
5. Coloca `google-services.json` en la carpeta raíz de `mobile/`

---

## 🔐 Configuración de Google Sign-In

### Paso 1: Configurar OAuth 2.0 en Google Cloud

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Selecciona tu proyecto (o créalo si no existe)
3. Ve a **APIs & Services** → **Credentials**
4. Click en **"Create Credentials"** → **"OAuth 2.0 Client IDs"**

### Paso 2: Crear Client IDs

Necesitas crear **3 Client IDs**:

#### a) Web Client ID
1. Tipo de aplicación: **Web application**
2. Nombre: `Clínica Web Client`
3. URIs autorizados:
   - `https://auth.expo.io/@YOUR_EXPO_USERNAME/clinica-citas-medicas`
4. Click en **"Create"**
5. Copia el **Client ID** → Este es tu `GOOGLE_WEB_CLIENT_ID`

#### b) Android Client ID
1. Tipo de aplicación: **Android**
2. Nombre: `Clínica Android`
3. Nombre del paquete: `com.clinica.citasmedicas`
4. SHA-1: (obtener con `eas credentials`)
5. Click en **"Create"**
6. Copia el **Client ID** → Este es tu `GOOGLE_ANDROID_CLIENT_ID`

#### c) iOS Client ID (opcional, si vas a compilar para iOS)
1. Tipo de aplicación: **iOS**
2. Nombre: `Clínica iOS`
3. Bundle ID: `com.clinica.citasmedicas`
4. Click en **"Create"**
5. Copia el **Client ID** → Este es tu `GOOGLE_IOS_CLIENT_ID`

---

## 🔑 Configuración de Variables de Entorno

### Paso 1: Copiar archivo de ejemplo

```bash
cp .env.example .env
```

### Paso 2: Completar `.env` con tus valores

```env
# BACKEND API
API_URL=http://TU_IP_LOCAL:8000

# FIREBASE
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
FIREBASE_PROJECT_ID=tu-proyecto
FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abc123

# GOOGLE SIGN-IN
GOOGLE_WEB_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
GOOGLE_ANDROID_CLIENT_ID=123456789-opqrstu.apps.googleusercontent.com
GOOGLE_IOS_CLIENT_ID=123456789-hijklmn.apps.googleusercontent.com

# EXPO EAS (obtener después de configurar EAS)
EAS_PROJECT_ID=tu-eas-project-id
```

> ⚠️ **IMPORTANTE**: 
> - `API_URL` debe ser tu IP local (no `localhost`) para que funcione en dispositivos físicos
> - Ejemplo: `http://192.168.1.100:8000`
> - Para obtener tu IP: `ipconfig` (Windows) o `ifconfig` (Mac/Linux)

---

## 💻 Ejecución en Desarrollo

### 1. Iniciar el Backend

```bash
cd ../backend
docker-compose up -d
# O si usas el backend directamente:
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Iniciar Expo

```bash
cd mobile
npm start
```

### 3. Opciones de Ejecución

- **Android Emulator**: Presiona `a` en la terminal
- **iOS Simulator** (Mac): Presiona `i`
- **Dispositivo Físico**: 
  1. Instala la app **Expo Go** desde Play Store / App Store
  2. Escanea el código QR que aparece en la terminal

---

## 📦 Compilación con EAS Build

### Paso 1: Login en Expo

```bash
eas login
```

### Paso 2: Configurar EAS

```bash
eas build:configure
```

Esto creará el archivo `eas.json` (ya incluido en el proyecto).

### Paso 3: Compilar APK para Android

#### Development Build (para pruebas)

```bash
eas build --platform android --profile development
```

#### Preview Build (APK para compartir)

```bash
eas build --platform android --profile preview
```

o usar el script incluido:

```bash
npm run build:apk
```

#### Production Build (App Bundle para Play Store)

```bash
eas build --platform android --profile production
```

### Paso 4: Descargar el APK

Una vez completado el build:
1. Ve a [Expo Dashboard](https://expo.dev/)
2. Encuentra tu build
3. Click en **"Download"**
4. Instala el APK en tu dispositivo Android

---

## 📁 Estructura del Proyecto

```
mobile/
├── app/                          # Pantallas (Expo Router)
│   ├── (tabs)/                   # Rutas protegidas (autenticadas)
│   │   ├── _layout.tsx          # Layout de tabs con protección
│   │   └── index.tsx            # Home (lista de citas)
│   ├── appointment/
│   │   ├── [id].tsx             # Detalle de cita
│   │   └── create.tsx           # Crear cita
│   ├── _layout.tsx              # Layout raíz (AuthProvider)
│   ├── index.tsx                # Redirección inicial
│   └── login.tsx                # Pantalla de login
├── src/
│   ├── components/              # Componentes reutilizables
│   │   ├── AppointmentCard.tsx
│   │   ├── Button.tsx
│   │   ├── ErrorMessage.tsx
│   │   └── LoadingSpinner.tsx
│   ├── config/                  # Configuraciones
│   │   ├── api.config.ts
│   │   ├── firebase.config.ts
│   │   └── google.config.ts
│   ├── contexts/                # Contextos globales
│   │   └── AuthContext.tsx
│   ├── services/                # Servicios
│   │   ├── apiService.ts        # Cliente HTTP con interceptores
│   │   └── firebaseAuthService.ts
│   └── types/                   # Tipos TypeScript
│       └── index.ts
├── .env.example                 # Plantilla de variables de entorno
├── .gitignore
├── app.json                     # Configuración de Expo
├── app.config.js                # Configuración dinámica
├── babel.config.js
├── eas.json                     # Configuración de EAS Build
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🔐 Flujo de Autenticación

```
┌─────────────────────────────────────────────────────────────────┐
│                    FLUJO DE AUTENTICACIÓN                        │
└─────────────────────────────────────────────────────────────────┘

1. Usuario presiona "Continuar con Google"
   ↓
2. App abre navegador con Google OAuth
   ↓
3. Usuario selecciona cuenta de Google
   ↓
4. Google retorna credenciales al App
   ↓
5. App obtiene Firebase ID Token
   ↓
6. App envía Firebase ID Token al Backend
   POST /auth/firebase-login
   {
     "firebase_token": "eyJhbGci...",
     "email": "usuario@gmail.com",
     "name": "Juan Pérez"
   }
   ↓
7. Backend valida token y busca/crea usuario
   ↓
8. Backend genera JWT propio
   ↓
9. Backend retorna JWT
   {
     "access_token": "eyJhbGci...",
     "token_type": "bearer"
   }
   ↓
10. App guarda JWT en SecureStore
    ↓
11. App usa JWT para todas las peticiones posteriores
    Authorization: Bearer eyJhbGci...
```

---

## 🌐 API Endpoints

### Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/auth/firebase-login` | Login con Firebase ID Token |
| GET | `/auth/me` | Obtener usuario actual |

### Citas Médicas

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/appointments` | Listar citas del usuario |
| GET | `/appointments/{id}` | Obtener detalle de cita |
| POST | `/appointments` | Crear nueva cita |
| PUT | `/appointments/{id}` | Actualizar cita |
| DELETE | `/appointments/{id}` | Eliminar cita |

### Doctores

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/doctors` | Listar doctores activos |
| GET | `/doctors/{id}` | Obtener detalle de doctor |

### Especialidades

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/specialties` | Listar especialidades activas |
| GET | `/specialties/{id}` | Obtener detalle de especialidad |

---

## 🐛 Troubleshooting

### Error: "Cannot connect to backend"

- Verifica que el backend esté corriendo
- Verifica que `API_URL` en `.env` sea tu IP local (no `localhost`)
- Asegúrate de estar en la misma red WiFi (app y backend)

### Error: "Google Sign-In failed"

- Verifica que `GOOGLE_WEB_CLIENT_ID` esté configurado correctamente
- Verifica que el SHA-1 en Firebase coincida con el de tu build
- Asegúrate de haber habilitado Google Sign-In en Firebase

### Error de compilación

- Elimina `node_modules` y reinstala:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```

---

## 📄 Licencia

Este proyecto es parte del curso de Desarrollo Web y Móvil.

---

## 👥 Autor

Desarrollo Web y Móvil - 2024
