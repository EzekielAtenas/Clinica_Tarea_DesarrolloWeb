# 🚀 GUÍA RÁPIDA DE INSTALACIÓN Y EJECUCIÓN

Esta guía te ayudará a ejecutar el proyecto completo en menos de 15 minutos.

---

## ✅ CHECKLIST PRE-INSTALACIÓN

Antes de comenzar, asegúrate de tener:

- [ ] **Node.js 18+** instalado ([Descargar](https://nodejs.org/))
- [ ] **Python 3.11+** instalado
- [ ] **Docker Desktop** instalado (para el backend)
- [ ] **Cuenta de Expo** ([Registrarse gratis](https://expo.dev/signup))
- [ ] **Cuenta de Firebase** ([Crear proyecto](https://console.firebase.google.com/))
- [ ] **Smartphone con Expo Go** instalado (Play Store / App Store)

---

## 📱 PARTE 1: CONFIGURAR LA APP MÓVIL

### Paso 1: Instalar Dependencias Globales

```bash
npm install -g expo-cli eas-cli
```

### Paso 2: Instalar Dependencias del Proyecto

```bash
cd mobile
npm install
```

### Paso 3: Configurar Firebase

#### 3.1 Crear Proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Click "Agregar proyecto" → Nombre: `clinica-citas-medicas`
3. Habilita Google Analytics (opcional)
4. Click "Crear proyecto"

#### 3.2 Registrar App Web

1. En el Dashboard → Click "Agregar app" → Selecciona **Web**
2. Nombre: `Clínica Mobile App`
3. Click "Registrar app"
4. **Copia las credenciales** que aparecen (las necesitarás en el paso 5)

#### 3.3 Habilitar Google Sign-In

1. Menú lateral → **Authentication** → **Sign-in method**
2. Click en **"Google"** → **"Habilitar"**
3. Ingresa un correo de soporte
4. Click **"Guardar"**

### Paso 4: Configurar Google OAuth

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Selecciona tu proyecto de Firebase (se crea automáticamente)
3. Ve a **APIs & Services** → **Credentials**
4. Click **"Create Credentials"** → **"OAuth 2.0 Client IDs"**

**Crear Web Client ID:**
- Tipo: **Web application**
- Nombre: `Clínica Web Client`
- URIs autorizados: `https://auth.expo.io/@YOUR_EXPO_USERNAME/clinica-citas-medicas`
- **Copia el Client ID generado**

### Paso 5: Configurar Variables de Entorno

```bash
cd mobile
cp .env.example .env
```

Abre `.env` y completa con tus valores:

```env
# IMPORTANTE: Usa tu IP local, NO localhost
API_URL=http://192.168.1.100:8000

# Pega tus credenciales de Firebase aquí
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
FIREBASE_PROJECT_ID=tu-proyecto
FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abc123

# Pega tu Google Web Client ID aquí
GOOGLE_WEB_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
GOOGLE_ANDROID_CLIENT_ID=
GOOGLE_IOS_CLIENT_ID=
```

**Para obtener tu IP local:**

Windows:
```bash
ipconfig
# Busca "Dirección IPv4" en tu adaptador WiFi/Ethernet
```

Mac/Linux:
```bash
ifconfig
# Busca "inet" en tu adaptador WiFi/Ethernet
```

---

## 🖥️ PARTE 2: CONFIGURAR EL BACKEND

### Paso 1: Iniciar Backend con Docker

```bash
cd backend
docker-compose up -d
```

Espera 30 segundos para que la base de datos se inicialice.

### Paso 2: Verificar que el Backend Funciona

Abre en tu navegador:
```
http://localhost:8000/docs
```

Deberías ver la documentación interactiva de FastAPI.

### Paso 3: (Opcional) Ver Logs del Backend

```bash
docker-compose logs -f
```

---

## ▶️ PARTE 3: EJECUTAR LA APP MÓVIL

### Paso 1: Iniciar Expo

```bash
cd mobile
npm start
```

### Paso 2: Abrir en tu Dispositivo

**Opción A: Dispositivo Físico (Recomendado)**

1. Abre la app **Expo Go** en tu smartphone
2. Escanea el código QR que aparece en la terminal
3. Espera a que cargue la app

**Opción B: Emulador Android**

1. Inicia Android Studio
2. Abre un emulador
3. En la terminal de Expo, presiona `a`

**Opción C: Simulator iOS (Solo Mac)**

1. En la terminal de Expo, presiona `i`

### Paso 3: Probar el Login

1. En la app, presiona **"Continuar con Google"**
2. Selecciona tu cuenta de Google
3. Deberías ver la pantalla de inicio con tus citas

---

## 🐛 SOLUCIÓN DE PROBLEMAS COMUNES

### ❌ Error: "Cannot connect to backend"

**Causa**: API_URL incorrecta

**Solución**:
1. Verifica que el backend esté corriendo: `http://localhost:8000/docs`
2. Verifica que `API_URL` en `.env` sea tu **IP local**, no `localhost`
3. Asegúrate de estar en la **misma red WiFi**
4. Reinicia Expo después de cambiar `.env`:
   ```bash
   # Presiona Ctrl+C para detener Expo
   npm start
   ```

### ❌ Error: "Google Sign-In failed"

**Causa**: Configuración de Google OAuth incorrecta

**Solución**:
1. Verifica que `GOOGLE_WEB_CLIENT_ID` esté correctamente copiado en `.env`
2. Verifica que Google Sign-In esté habilitado en Firebase
3. Verifica que la URI autorizada incluya tu username de Expo:
   ```
   https://auth.expo.io/@YOUR_EXPO_USERNAME/clinica-citas-medicas
   ```
4. Limpia caché de Expo:
   ```bash
   expo start -c
   ```

### ❌ Backend retorna 404 en `/auth/firebase-login`

**Causa**: Cambios en el backend no aplicados

**Solución**:
```bash
cd backend
docker-compose restart
```

### ❌ Error: "Firebase configuration error"

**Causa**: Variables de Firebase no configuradas

**Solución**:
1. Verifica que todas las variables `FIREBASE_*` estén en `.env`
2. Verifica que no haya espacios extra o comillas
3. Reinicia Expo después de editar `.env`

---

## 📱 COMPILAR APK (Opcional)

### Requisitos

- Cuenta de Expo creada
- EAS CLI instalado

### Pasos

1. **Login en Expo**:
   ```bash
   eas login
   ```

2. **Configurar EAS** (solo la primera vez):
   ```bash
   eas build:configure
   ```

3. **Compilar APK**:
   ```bash
   npm run build:apk
   ```
   
   O:
   ```bash
   eas build --platform android --profile preview
   ```

4. **Esperar** (5-15 minutos)

5. **Descargar APK**:
   - Ve a [expo.dev](https://expo.dev/)
   - Encuentra tu build
   - Click en "Download"

6. **Instalar en Android**:
   - Transfiere el APK a tu dispositivo
   - Habilita "Instalar apps desconocidas"
   - Instala el APK

---

## 🎉 ¡LISTO!

Si llegaste hasta aquí, deberías tener:

✅ Backend corriendo en Docker  
✅ Firebase configurado  
✅ App móvil corriendo en tu dispositivo  
✅ Login con Google funcionando  
✅ Citas médicas sincronizadas con el backend  

---

## 📚 DOCUMENTACIÓN ADICIONAL

- **README completo del móvil**: `mobile/README.md`
- **Documento técnico**: `mobile/ARQUITECTURA_TECNICA.md`
- **README del backend**: `backend/README.md`
- **API Docs**: http://localhost:8000/docs

---

## 🆘 AYUDA

Si encuentras problemas que no puedes resolver:

1. Revisa los logs del backend: `docker-compose logs -f`
2. Revisa la consola de Expo en la terminal
3. Revisa la documentación técnica: `mobile/ARQUITECTURA_TECNICA.md`

---

**¡Buena suerte con tu proyecto!** 🚀
