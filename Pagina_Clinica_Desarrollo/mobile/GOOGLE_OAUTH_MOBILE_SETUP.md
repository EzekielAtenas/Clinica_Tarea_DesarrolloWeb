# Configuración de Google OAuth para Móvil

## 📱 Estado Actual

- ✅ **Web**: Google Sign-In funciona perfectamente
- ✅ **Email/Password**: Funciona en todas las plataformas
- ⚙️ **Móvil (Android/iOS)**: Requiere configuración adicional

## 🔧 Pasos para habilitar Google Sign-In en Móvil

### 1. Crear Client IDs de Android e iOS en Google Cloud Console

#### A. Android Client ID

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Selecciona tu proyecto: `taller-desarrollo-web`
3. Ve a **APIs & Services > Credentials**
4. Click en **+ CREATE CREDENTIALS > OAuth 2.0 Client ID**
5. Selecciona **Android**
6. Completa los campos:
   - **Name**: `Clínica Android App`
   - **Package name**: `com.parzival_0.desarrolloweb` (debe coincidir con tu app.json)
   - **SHA-1**: Obtenerlo ejecutando:
     ```bash
     cd mobile
     eas credentials
     ```
     Selecciona Android > Keystore > View SHA-1
7. Click en **CREATE**
8. Copia el **Client ID** generado

#### B. iOS Client ID

1. En la misma sección de Credentials
2. Click en **+ CREATE CREDENTIALS > OAuth 2.0 Client ID**
3. Selecciona **iOS**
4. Completa los campos:
   - **Name**: `Clínica iOS App`
   - **Bundle ID**: `com.parzival_0.desarrolloweb` (debe coincidir con tu app.json)
5. Click en **CREATE**
6. Copia el **Client ID** generado

### 2. Configurar los Client IDs en tu app

Edita el archivo `mobile/app.json` y agrega los Client IDs en la sección `extra`:

```json
{
  "expo": {
    "extra": {
      "googleWebClientId": "81124930476-hh3dk5scvm9or9c059ct9pv894oasjah.apps.googleusercontent.com",
      "googleIosClientId": "TU_IOS_CLIENT_ID_AQUI.apps.googleusercontent.com",
      "googleAndroidClientId": "TU_ANDROID_CLIENT_ID_AQUI.apps.googleusercontent.com"
    }
  }
}
```

### 3. Hacer un Build Nativo con EAS

**IMPORTANTE**: Google OAuth NO funciona en Expo Go debido a limitaciones de URIs dinámicos.

Para probar en móvil necesitas hacer un build:

```bash
cd mobile

# Build para Android (desarrollo)
eas build --platform android --profile development

# O build para iOS (desarrollo)
eas build --platform ios --profile development
```

### 4. Instalar el build en tu dispositivo

Una vez completado el build:

1. EAS te dará un link para descargar el APK (Android) o IPA (iOS)
2. Instala la app en tu dispositivo
3. Ahora Google Sign-In funcionará correctamente

## 🔍 Diferencias entre Expo Go y Build Nativo

| Característica | Expo Go | Build Nativo (EAS) |
|---------------|---------|-------------------|
| Email/Password Login | ✅ Funciona | ✅ Funciona |
| Google OAuth Web | ✅ Funciona | ✅ Funciona |
| Google OAuth Móvil | ❌ No funciona | ✅ Funciona |
| Instalación | Inmediata | Requiere build |
| Testing | Rápido | Más lento |

## 📝 Solución Temporal para Testing

Mientras no tengas el build nativo, puedes usar:

1. **Web Browser**: Presiona `w` en la terminal de Expo para abrir en web
   - Google OAuth funciona perfectamente
   
2. **Email/Password**: Funciona en todas las plataformas
   - Usa las credenciales de prueba: `test@example.com` / `test123`
   - O registra una nueva cuenta

## 🚀 Próximos Pasos Recomendados

1. ✅ Probar registro de nuevos usuarios (ya implementado)
2. ✅ Probar login con email/password (ya funciona)
3. ⏳ Crear Client IDs de Android e iOS
4. ⏳ Hacer build nativo con EAS
5. ⏳ Probar Google OAuth en dispositivo real

## 💡 Notas Adicionales

- Los Client IDs de Android/iOS deben estar autorizados en Firebase Console
- El bundle ID/package name debe coincidir exactamente entre:
  - Google Cloud Console
  - Firebase Console
  - app.json
- El SHA-1 del keystore debe ser el mismo que usas para signing

## 🆘 Troubleshooting

### Error: "OAuth request not ready"
- Verifica que los Client IDs estén en `app.json`
- Reinicia el servidor Expo

### Error: "unauthorized_client"
- Verifica que el Client ID sea correcto
- Asegúrate de que el bundle ID/package name coincida
- Verifica el SHA-1 en Android

### OAuth se cierra inmediatamente
- Normal en Expo Go (limitación conocida)
- Solución: Hacer build nativo con EAS
