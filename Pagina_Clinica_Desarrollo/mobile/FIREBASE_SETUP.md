# 🔥 GUÍA COMPLETA DE CONFIGURACIÓN FIREBASE

Esta guía te ayudará a configurar Firebase paso a paso con capturas y explicaciones detalladas.

---

## 📋 ÍNDICE

1. [Crear Proyecto en Firebase](#1-crear-proyecto-en-firebase)
2. [Registrar App Web](#2-registrar-app-web)
3. [Habilitar Google Sign-In](#3-habilitar-google-sign-in)
4. [Configurar Google Cloud Console](#4-configurar-google-cloud-console)
5. [Obtener Credenciales](#5-obtener-credenciales)
6. [Configurar App Android (para APK)](#6-configurar-app-android-para-apk)
7. [Verificar Configuración](#7-verificar-configuración)

---

## 1. CREAR PROYECTO EN FIREBASE

### Paso 1.1: Ir a Firebase Console

Abre tu navegador y ve a: **[https://console.firebase.google.com/](https://console.firebase.google.com/)**

### Paso 1.2: Crear Nuevo Proyecto

1. Click en el botón **"Agregar proyecto"** o **"Create a project"**
2. Ingresa el nombre del proyecto: `clinica-citas-medicas`
3. Click en **"Continuar"**

### Paso 1.3: Configurar Google Analytics (Opcional)

1. Deja habilitado Google Analytics si lo deseas (recomendado para producción)
2. Click en **"Continuar"**
3. Selecciona una cuenta de Analytics o crea una nueva
4. Click en **"Crear proyecto"**

### Paso 1.4: Esperar

El proyecto tomará 30-60 segundos en crearse. Cuando termine, click en **"Continuar"**.

---

## 2. REGISTRAR APP WEB

### Paso 2.1: Agregar App

1. En el Dashboard de tu proyecto, verás tres iconos: iOS, Android, Web
2. Click en el ícono **"</>"** (Web)

### Paso 2.2: Registrar App

1. **Nombre de la app**: `Clínica Mobile App`
2. **NO marques** "Firebase Hosting" (no lo necesitamos)
3. Click en **"Registrar app"**

### Paso 2.3: Copiar Configuración

Verás un código JavaScript como este:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyA1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q",
  authDomain: "clinica-citas-medicas.firebaseapp.com",
  projectId: "clinica-citas-medicas",
  storageBucket: "clinica-citas-medicas.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890abcdef"
};
```

**IMPORTANTE**: Copia estos valores en un archivo de texto temporal. Los necesitarás para el archivo `.env`.

### Paso 2.4: Continuar

Click en **"Continuar a la consola"**

---

## 3. HABILITAR GOOGLE SIGN-IN

### Paso 3.1: Ir a Authentication

1. En el menú lateral izquierdo, click en **"Authentication"**
2. Si es la primera vez, click en **"Comenzar"** o **"Get started"**

### Paso 3.2: Seleccionar Método de Autenticación

1. Click en la pestaña **"Sign-in method"**
2. En la lista de proveedores, busca **"Google"**
3. Click en **"Google"**

### Paso 3.3: Habilitar Google

1. Activa el switch para **"Habilitar"**
2. **Correo de asistencia del proyecto**: Ingresa tu email (ej: `tu-email@gmail.com`)
3. Click en **"Guardar"**

Deberías ver que Google ahora tiene el estado **"Habilitado"** en verde.

---

## 4. CONFIGURAR GOOGLE CLOUD CONSOLE

### Paso 4.1: Ir a Google Cloud Console

Abre: **[https://console.cloud.google.com/](https://console.cloud.google.com/)**

### Paso 4.2: Seleccionar Proyecto

En la parte superior, en el selector de proyectos:
1. Click en el selector (debería decir el nombre del proyecto actual)
2. Busca y selecciona: `clinica-citas-medicas`
   - Firebase crea automáticamente un proyecto en Google Cloud con el mismo nombre

### Paso 4.3: Ir a APIs & Services

1. En el menú lateral izquierdo (☰), click en **"APIs & Services"**
2. Luego click en **"Credentials"**

### Paso 4.4: Crear OAuth Client ID

1. Click en **"+ CREATE CREDENTIALS"** en la parte superior
2. Selecciona **"OAuth client ID"**

### Paso 4.5: Configurar Pantalla de Consentimiento (si es necesario)

Si es la primera vez, te pedirá configurar la pantalla de consentimiento:

1. Click en **"CONFIGURE CONSENT SCREEN"**
2. Selecciona **"External"** (para permitir cualquier cuenta de Google)
3. Click en **"CREATE"**

**Información de la app**:
- **App name**: `Clínica Citas Médicas`
- **User support email**: Tu email
- **Developer contact**: Tu email
- Click en **"SAVE AND CONTINUE"**

**Scopes** (Alcances):
- Deja los valores por defecto
- Click en **"SAVE AND CONTINUE"**

**Test users** (opcional):
- Puedes agregar emails de prueba
- Click en **"SAVE AND CONTINUE"**

**Summary**:
- Revisa y click en **"BACK TO DASHBOARD"**

### Paso 4.6: Crear Web Client ID

Vuelve a **"Credentials"** y:

1. Click en **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
2. **Application type**: Selecciona **"Web application"**
3. **Name**: `Clínica Web Client`
4. **Authorized JavaScript origins**: (déjalo vacío por ahora)
5. **Authorized redirect URIs**: Click en **"+ ADD URI"** y agrega:
   ```
   https://auth.expo.io/@YOUR_EXPO_USERNAME/clinica-citas-medicas
   ```
   
   **IMPORTANTE**: Reemplaza `YOUR_EXPO_USERNAME` con tu username real de Expo.
   
   Para obtener tu username:
   ```bash
   expo whoami
   ```

6. Click en **"CREATE"**

### Paso 4.7: Copiar Web Client ID

Se abrirá un modal con tus credenciales:

```
Client ID: 123456789012-abc123def456ghi789jkl012mno345pqr.apps.googleusercontent.com
Client secret: GOCSPX-abc123def456ghi789jkl012
```

**Copia el Client ID** (no necesitas el secret). Este es tu `GOOGLE_WEB_CLIENT_ID`.

---

## 5. OBTENER CREDENCIALES

### Resumen de Credenciales Obtenidas

Hasta ahora deberías tener:

✅ **Firebase Config** (Paso 2):
```
FIREBASE_API_KEY=AIzaSyA...
FIREBASE_AUTH_DOMAIN=clinica-citas-medicas.firebaseapp.com
FIREBASE_PROJECT_ID=clinica-citas-medicas
FIREBASE_STORAGE_BUCKET=clinica-citas-medicas.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789012
FIREBASE_APP_ID=1:123456789012:web:abc...
```

✅ **Google Web Client ID** (Paso 4):
```
GOOGLE_WEB_CLIENT_ID=123456789012-abc...apps.googleusercontent.com
```

### Configurar `.env`

Abre el archivo `mobile/.env` y pega estos valores:

```env
# Backend API (usa tu IP local)
API_URL=http://192.168.1.100:8000

# Firebase Configuration
FIREBASE_API_KEY=AIzaSyA...
FIREBASE_AUTH_DOMAIN=clinica-citas-medicas.firebaseapp.com
FIREBASE_PROJECT_ID=clinica-citas-medicas
FIREBASE_STORAGE_BUCKET=clinica-citas-medicas.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789012
FIREBASE_APP_ID=1:123456789012:web:abc...

# Google Sign-In
GOOGLE_WEB_CLIENT_ID=123456789012-abc...apps.googleusercontent.com
GOOGLE_ANDROID_CLIENT_ID=
GOOGLE_IOS_CLIENT_ID=
```

---

## 6. CONFIGURAR APP ANDROID (PARA APK)

**IMPORTANTE**: Solo necesitas esto si vas a compilar el APK con EAS Build.

### Paso 6.1: Obtener SHA-1 Fingerprint

Primero debes configurar EAS y obtener el SHA-1:

```bash
cd mobile
eas build:configure
eas credentials
```

Selecciona tu proyecto Android y copia el **SHA-1**.

**Tu SHA-1 actual es**: `28:52:FE:21:9E:AB:5A:DE:14:5D:1E:2D:75:EA:A7:6D:B3:8D:8F:12`

### Paso 6.2: Agregar Android App en Firebase

1. En Firebase Console, en el Dashboard del proyecto
2. Click en el ícono de **Android**
3. **Nombre del paquete de Android**: `com.clinica.citasmedicas`
   - Debe coincidir EXACTAMENTE con el `package` en `app.json`
4. **Nombre de la app** (opcional): `Clínica Android`
5. **SHA-1**: Pega el SHA-1 que obtuviste en el paso anterior
6. Click en **"Registrar app"**

### Paso 6.3: Descargar google-services.json

1. Click en **"Descargar google-services.json"**
2. Guarda el archivo en la carpeta raíz de `mobile/`:
   ```
   mobile/
   ├── google-services.json  ← Aquí
   ├── app.json
   ├── package.json
   └── ...
   ```

### Paso 6.4: Crear Android Client ID

Vuelve a Google Cloud Console → Credentials:

1. **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
2. **Application type**: **"Android"**
3. **Name**: `Clínica Android`
4. **Package name**: `com.clinica.citasmedicas`
5. **SHA-1**: Pega el mismo SHA-1 de antes
6. Click en **"CREATE"**
7. **Copia el Client ID** generado

### Paso 6.5: Actualizar .env

Agrega el Android Client ID a tu `.env`:

```env
GOOGLE_ANDROID_CLIENT_ID=123456789012-xyz...apps.googleusercontent.com
```

---

## 7. VERIFICAR CONFIGURACIÓN

### Checklist Final

Antes de ejecutar la app, verifica:

- [ ] ✅ Proyecto creado en Firebase
- [ ] ✅ App Web registrada en Firebase
- [ ] ✅ Google Sign-In habilitado en Firebase Authentication
- [ ] ✅ OAuth Client ID (Web) creado en Google Cloud Console
- [ ] ✅ URI de redirección configurado: `https://auth.expo.io/@YOUR_USERNAME/...`
- [ ] ✅ Archivo `.env` completado con todas las credenciales
- [ ] ✅ (Para APK) App Android registrada en Firebase
- [ ] ✅ (Para APK) `google-services.json` descargado
- [ ] ✅ (Para APK) Android Client ID creado

### Probar Configuración

1. **Iniciar Backend**:
   ```bash
   cd backend
   docker-compose up -d
   ```

2. **Iniciar App Móvil**:
   ```bash
   cd mobile
   npm start
   ```

3. **Probar Login**:
   - Abre la app en tu dispositivo
   - Click en "Continuar con Google"
   - Selecciona tu cuenta
   - Debería redirigir a la pantalla de inicio

### Si hay Errores

**Error: "Google Sign-In failed"**
- Verifica que `GOOGLE_WEB_CLIENT_ID` esté correcto
- Verifica que la URI de redirección incluya tu username de Expo
- Verifica que Google Sign-In esté habilitado en Firebase

**Error: "Cannot connect to backend"**
- Verifica que `API_URL` sea tu IP local, no `localhost`
- Verifica que el backend esté corriendo: `http://localhost:8000/docs`

---

## 🎉 ¡CONFIGURACIÓN COMPLETA!

Si llegaste hasta aquí, Firebase está completamente configurado y listo para usar.

### Próximos Pasos

1. Lee `QUICK_START.md` para ejecutar la app
2. Lee `README.md` para documentación completa
3. Lee `ARQUITECTURA_TECNICA.md` para entender el flujo de autenticación

---

## 📚 RECURSOS ADICIONALES

- **Firebase Docs**: https://firebase.google.com/docs
- **Google Cloud Console**: https://console.cloud.google.com/
- **Expo Auth Session**: https://docs.expo.dev/guides/authentication/
- **Expo EAS Build**: https://docs.expo.dev/build/introduction/

---

**¡Buena suerte!** 🚀
