# 📐 Documento Técnico de Arquitectura
## Aplicación Móvil - Clínica Citas Médicas

**Versión:** 1.0.0  
**Fecha:** Noviembre 2024  
**Autor:** Desarrollo Web y Móvil

---

## 1. RESUMEN EJECUTIVO

Este documento describe la arquitectura técnica de la aplicación móvil para gestión de citas médicas, desarrollada con React Native y Expo. La aplicación se integra con un backend FastAPI existente y utiliza Firebase para autenticación social con Google.

### 1.1 Objetivos del Sistema

- Proporcionar una interfaz móvil nativa para gestión de citas médicas
- Implementar autenticación social segura con Google/Firebase
- Conectar de forma segura con el backend existente
- Mantener sincronización de estado entre app y servidor
- Generar APK para distribución en dispositivos Android

---

## 2. ARQUITECTURA GENERAL

### 2.1 Diagrama de Arquitectura de Alto Nivel

```
┌─────────────────────────────────────────────────────────────────┐
│                    APLICACIÓN MÓVIL (React Native + Expo)       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐   │
│  │   UI Layer     │  │  State Layer   │  │ Service Layer  │   │
│  │                │  │                │  │                │   │
│  │ - Screens      │→→│ - Auth Context │→→│ - API Service  │   │
│  │ - Components   │  │ - User State   │  │ - Firebase     │   │
│  │ - Navigation   │  │ - App State    │  │ - Storage      │   │
│  └────────────────┘  └────────────────┘  └────────────────┘   │
│                                                │                │
└────────────────────────────────────────────────┼────────────────┘
                                                 │
                    ┌────────────────────────────┼────────────────────────┐
                    │                            │                        │
                    ▼                            ▼                        ▼
         ┌─────────────────────┐    ┌────────────────────┐    ┌─────────────────┐
         │  Firebase Auth      │    │  Backend FastAPI   │    │  Secure Storage │
         │  (Google OAuth)     │    │  (PostgreSQL)      │    │  (Device)       │
         └─────────────────────┘    └────────────────────┘    └─────────────────┘
```

### 2.2 Capas de la Aplicación

#### **UI Layer (Presentación)**
- **Responsabilidad**: Renderizar interfaces y capturar interacciones del usuario
- **Tecnologías**: React Native, Expo Router, TypeScript
- **Componentes**: Screens, Components, Navigation

#### **State Layer (Gestión de Estado)**
- **Responsabilidad**: Mantener y distribuir el estado global de la aplicación
- **Tecnologías**: React Context API
- **Componentes**: AuthContext, Hooks personalizados

#### **Service Layer (Lógica de Negocio)**
- **Responsabilidad**: Comunicación con servicios externos y manejo de datos
- **Tecnologías**: Axios, Firebase SDK, SecureStore
- **Componentes**: API Service, Firebase Auth Service, Storage Service

---

## 3. FLUJO DE AUTENTICACIÓN

### 3.1 Diagrama de Secuencia Completo

```
Usuario          App Móvil          Firebase          Backend          Storage
  │                │                   │                 │                │
  │ 1. Click      │                   │                 │                │
  │ "Login con    │                   │                 │                │
  │  Google"      │                   │                 │                │
  │───────────────>│                   │                 │                │
  │                │ 2. Abrir OAuth   │                 │                │
  │                │ en navegador      │                 │                │
  │                │──────────────────>│                 │                │
  │                │                   │                 │                │
  │ 3. Selecciona │                   │                 │                │
  │    cuenta     │                   │                 │                │
  │───────────────────────────────────>│                 │                │
  │                │                   │                 │                │
  │                │ 4. Google retorna │                 │                │
  │                │    credenciales   │                 │                │
  │                │<──────────────────│                 │                │
  │                │                   │                 │                │
  │                │ 5. Autenticar con │                 │                │
  │                │    Google token   │                 │                │
  │                │──────────────────>│                 │                │
  │                │                   │                 │                │
  │                │ 6. Firebase       │                 │                │
  │                │    ID Token       │                 │                │
  │                │<──────────────────│                 │                │
  │                │                   │                 │                │
  │                │ 7. POST /auth/firebase-login        │                │
  │                │    { firebase_token, email, name }  │                │
  │                │────────────────────────────────────>│                │
  │                │                   │                 │                │
  │                │                   │ 8. Buscar/Crear │                │
  │                │                   │    usuario      │                │
  │                │                   │    en BD        │                │
  │                │                   │                 │                │
  │                │ 9. Generar JWT    │                 │                │
  │                │    del backend    │                 │                │
  │                │<────────────────────────────────────│                │
  │                │                   │                 │                │
  │                │ 10. Guardar tokens│                 │                │
  │                │────────────────────────────────────────────────────>│
  │                │                   │                 │                │
  │ 11. Mostrar   │                   │                 │                │
  │     Home      │                   │                 │                │
  │<───────────────│                   │                 │                │
  │                │                   │                 │                │
  │                │ 12. Peticiones posteriores          │                │
  │                │     con JWT en header               │                │
  │                │────────────────────────────────────>│                │
  │                │                   │                 │                │
```

### 3.2 Tokens en el Sistema

#### **Firebase ID Token**
- **Origen**: Generado por Firebase después de autenticación con Google
- **Uso**: Se envía al backend UNA VEZ para obtener el JWT del backend
- **Almacenamiento**: SecureStore (solo para referencia, no se usa después)
- **Duración**: 1 hora (pero no importa, solo se usa una vez)

#### **Backend JWT**
- **Origen**: Generado por el backend después de validar Firebase ID Token
- **Uso**: Se envía en TODAS las peticiones posteriores al backend
- **Almacenamiento**: SecureStore
- **Header**: `Authorization: Bearer <token>`
- **Duración**: 30 minutos (configurable)
- **Contenido**: `{ sub: user_id, rut: rut, role: role }`

### 3.3 Flujo de Peticiones Autenticadas

```
App Request       API Interceptor      Backend
     │                   │                 │
     │ 1. GET /appointments               │
     │──────────────────>│                 │
     │                   │                 │
     │                   │ 2. Leer JWT     │
     │                   │    desde        │
     │                   │    SecureStore  │
     │                   │                 │
     │                   │ 3. Agregar      │
     │                   │    header       │
     │                   │                 │
     │                   │ 4. GET /appointments
     │                   │    Authorization: Bearer <JWT>
     │                   │────────────────>│
     │                   │                 │
     │                   │ 5. Validar JWT  │
     │                   │                 │
     │                   │ 6. Respuesta    │
     │                   │<────────────────│
     │                   │                 │
     │ 7. Datos          │                 │
     │<──────────────────│                 │
```

---

## 4. COMPONENTES PRINCIPALES

### 4.1 AuthContext

**Ubicación**: `src/contexts/AuthContext.tsx`

**Responsabilidades**:
- Mantener el estado global de autenticación
- Proveer funciones para login/logout
- Sincronizar estado entre Firebase y Backend
- Persistir sesión del usuario

**Estado**:
```typescript
{
  user: User | null,           // Datos del usuario actual
  isLoading: boolean,          // Estado de carga
  isAuthenticated: boolean,    // true si hay usuario
  error: string | null         // Errores de autenticación
}
```

**Métodos**:
```typescript
signInWithGoogle(): Promise<void>  // Login con Google
signOut(): Promise<void>            // Cerrar sesión
refreshUser(): Promise<void>        // Actualizar datos del usuario
```

### 4.2 API Service

**Ubicación**: `src/services/apiService.ts`

**Responsabilidades**:
- Cliente HTTP centralizado con Axios
- Interceptores de request/response
- Manejo automático de autenticación
- Gestión de errores HTTP

**Interceptor de Request**:
```typescript
// Antes de cada petición:
1. Leer JWT desde SecureStore
2. Agregar header: Authorization: Bearer <token>
3. Enviar petición
```

**Interceptor de Response**:
```typescript
// En cada respuesta:
1. Si status = 200-299 → Success
2. Si status = 401 → Limpiar tokens, redirigir a login
3. Si status = 4xx/5xx → Mostrar error
```

### 4.3 Firebase Auth Service

**Ubicación**: `src/services/firebaseAuthService.ts`

**Responsabilidades**:
- Gestionar autenticación con Firebase
- Manejar flujo de Google Sign-In
- Obtener Firebase ID Token

**Flujo Principal**:
```typescript
1. signInWithGoogle()
   ↓
2. Abrir OAuth en navegador
   ↓
3. Obtener Google ID Token
   ↓
4. Autenticar en Firebase con Google Token
   ↓
5. Obtener Firebase ID Token
   ↓
6. Retornar { firebaseUser, firebaseIdToken }
```

---

## 5. ENDPOINTS DEL BACKEND

### 5.1 Endpoint Firebase Login

**Nuevo Endpoint Agregado al Backend**

```http
POST /auth/firebase-login
Content-Type: application/json

{
  "firebase_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6Ijg...",
  "email": "usuario@gmail.com",
  "name": "Juan Pérez"
}
```

**Respuesta Exitosa**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Lógica del Endpoint**:
```python
1. Recibir Firebase ID Token
2. Buscar usuario por email en la base de datos
3. Si NO existe:
   a. Crear nuevo usuario
   b. Generar RUT temporal
   c. Asignar rol "patient" por defecto
   d. Guardar en base de datos
4. Si existe:
   a. Verificar que esté activo
5. Generar JWT del backend
6. Retornar JWT
```

### 5.2 Endpoints de Citas

| Método | Endpoint | Requiere Auth | Descripción |
|--------|----------|---------------|-------------|
| GET | `/appointments` | Sí | Lista citas del usuario |
| GET | `/appointments/{id}` | Sí | Detalle de cita |
| POST | `/appointments` | Sí | Crear cita |
| PUT | `/appointments/{id}` | Sí | Actualizar cita |
| DELETE | `/appointments/{id}` | Sí | Eliminar cita |

**Ejemplo de Petición**:
```http
GET /appointments
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 6. SEGURIDAD

### 6.1 Almacenamiento de Tokens

```
┌─────────────────────────────────────────┐
│      Expo SecureStore                   │
│  (Keychain iOS / Keystore Android)     │
├─────────────────────────────────────────┤
│                                         │
│  Key: backend_jwt_token                │
│  Value: eyJhbGciOiJIUzI1NiIsInR5...   │
│                                         │
│  Key: firebase_id_token                │
│  Value: eyJhbGciOiJSUzI1NiIsImtp...   │
│                                         │
│  Key: user_data                        │
│  Value: { "id": 1, "name": "..." }     │
│                                         │
└─────────────────────────────────────────┘
```

**Características de SecureStore**:
- **iOS**: Usa Keychain (encriptado por hardware)
- **Android**: Usa Keystore (encriptado por hardware)
- **Seguro**: Los tokens no se pueden leer desde otras apps
- **Persistente**: Sobrevive al cierre de la app

### 6.2 Flujo de Expiración de Tokens

```
1. JWT expira (30 minutos)
   ↓
2. Backend retorna 401 Unauthorized
   ↓
3. Interceptor detecta 401
   ↓
4. Limpiar tokens del SecureStore
   ↓
5. Redirigir al usuario a /login
   ↓
6. Usuario debe volver a autenticarse
```

---

## 7. NAVEGACIÓN

### 7.1 Estructura de Rutas (Expo Router)

```
app/
├── _layout.tsx              # Raíz (AuthProvider)
├── index.tsx                # Redirección inicial
├── login.tsx                # Pantalla pública
├── (tabs)/                  # Rutas protegidas
│   ├── _layout.tsx         # Verificación de auth
│   └── index.tsx           # Home (lista citas)
└── appointment/
    ├── [id].tsx            # Detalle (protegida)
    └── create.tsx          # Crear (protegida)
```

### 7.2 Protección de Rutas

```typescript
// En (tabs)/_layout.tsx
export default function TabsLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return <Tabs>...</Tabs>;
}
```

---

## 8. COMPILACIÓN Y DISTRIBUCIÓN

### 8.1 Proceso de Build con EAS

```
Developer       EAS Build Service       Expo Dashboard
    │                   │                      │
    │ 1. eas build      │                      │
    │──────────────────>│                      │
    │                   │                      │
    │                   │ 2. Leer eas.json    │
    │                   │    y app.json       │
    │                   │                      │
    │                   │ 3. Instalar deps    │
    │                   │    npm install      │
    │                   │                      │
    │                   │ 4. Compilar TypeScript
    │                   │    tsc               │
    │                   │                      │
    │                   │ 5. Bundle assets    │
    │                   │    metro bundler    │
    │                   │                      │
    │                   │ 6. Generar APK      │
    │                   │    gradle build     │
    │                   │                      │
    │                   │ 7. Subir a Dashboard│
    │                   │─────────────────────>│
    │                   │                      │
    │ 8. Notificación   │                      │
    │<──────────────────────────────────────────
    │                   │                      │
    │ 9. Descargar APK  │                      │
    │──────────────────────────────────────────>
```

### 8.2 Perfiles de Build

**Development**:
- Incluye devtools
- APK con Expo Dev Client
- Para debugging en dispositivos físicos

**Preview**:
- APK standalone
- Sin devtools
- Para testing y compartir con testers

**Production**:
- App Bundle (.aab)
- Optimizado
- Para subir a Google Play Store

---

## 9. TECNOLOGÍAS Y DEPENDENCIAS

### 9.1 Stack Tecnológico

| Categoría | Tecnología | Versión | Propósito |
|-----------|------------|---------|-----------|
| Framework | React Native | 0.74.0 | Framework móvil |
| Runtime | Expo | ~51.0.0 | Entorno de desarrollo |
| Navegación | Expo Router | ~3.5.0 | Navegación basada en archivos |
| Lenguaje | TypeScript | 5.3.3 | Tipado estático |
| HTTP Client | Axios | 1.6.2 | Peticiones HTTP |
| Autenticación | Firebase | 10.7.1 | Auth con Google |
| Storage | Expo SecureStore | ~13.0.1 | Almacenamiento seguro |
| Fechas | date-fns | 3.0.6 | Formateo de fechas |

---

## 10. CONCLUSIONES Y RECOMENDACIONES

### 10.1 Logros del Proyecto

✅ Integración completa con backend existente  
✅ Autenticación social con Google/Firebase  
✅ Flujo de tokens seguro (Firebase → Backend JWT)  
✅ Navegación con protección de rutas  
✅ Manejo de estado global con Context API  
✅ Interceptores HTTP automáticos  
✅ Compilación de APK con EAS Build  

### 10.2 Mejoras Futuras

- **Validación de Firebase Token en Backend**: Usar Firebase Admin SDK para verificar el token
- **Refresh Token**: Implementar refresh automático del JWT antes de expirar
- **Caché**: Agregar caché local para reducir peticiones al backend
- **Notificaciones Push**: Implementar con Firebase Cloud Messaging
- **Modo Offline**: Sincronización cuando recupere conexión
- **Testing**: Agregar tests unitarios e integración

---

**Fin del Documento**

Este documento describe la arquitectura completa de la aplicación móvil y cómo se integra con el sistema existente.
