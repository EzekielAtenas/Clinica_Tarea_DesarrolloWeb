# 🎨 ASSETS PLACEHOLDER

Este archivo documenta los assets necesarios para la aplicación móvil.

---

## 📱 ASSETS REQUERIDOS

### Ubicación

Todos los assets deben estar en la carpeta `assets/` en la raíz del proyecto móvil:

```
mobile/
├── assets/
│   ├── icon.png           # Ícono de la app (1024x1024)
│   ├── splash.png         # Pantalla de carga (1242x2436)
│   ├── adaptive-icon.png  # Ícono Android (1024x1024)
│   └── favicon.png        # Favicon web (48x48)
```

---

## 🖼️ ESPECIFICACIONES

### 1. icon.png

**Dimensiones**: 1024x1024 px  
**Formato**: PNG con transparencia  
**Uso**: Ícono principal de la app

**Recomendaciones**:
- Fondo transparente
- El contenido importante debe estar centrado
- Evitar texto pequeño (no se lee en tamaños pequeños)

**Diseño sugerido**:
```
┌─────────────────────┐
│                     │
│       🏥            │
│   CLÍNICA           │
│                     │
└─────────────────────┘
```

### 2. splash.png

**Dimensiones**: 1242x2436 px (iPhone X)  
**Formato**: PNG  
**Uso**: Pantalla de carga al abrir la app

**Recomendaciones**:
- Fondo blanco o del color de la marca
- Logo centrado
- Puede incluir texto: "Clínica Citas Médicas"

**Diseño sugerido**:
```
┌─────────────────────┐
│                     │
│                     │
│                     │
│       🏥            │
│   CLÍNICA           │
│   Citas Médicas     │
│                     │
│                     │
│                     │
└─────────────────────┘
```

### 3. adaptive-icon.png

**Dimensiones**: 1024x1024 px  
**Formato**: PNG  
**Uso**: Ícono adaptativo para Android 8.0+

**Recomendaciones**:
- **Safe zone**: El contenido importante debe estar en un círculo de 660px de diámetro centrado
- Puede tener fondo de color (no transparente)
- Android recortará el ícono en diferentes formas

**Diseño sugerido**:
```
┌─────────────────────┐
│  ┌───────────────┐  │
│  │               │  │
│  │      🏥       │  │ ← Safe zone (660px)
│  │   CLÍNICA     │  │
│  │               │  │
│  └───────────────┘  │
└─────────────────────┘
```

### 4. favicon.png

**Dimensiones**: 48x48 px  
**Formato**: PNG  
**Uso**: Favicon para la versión web

---

## 🎨 CÓMO CREAR LOS ASSETS

### Opción 1: Usar Figma (Recomendado)

1. Crea un nuevo proyecto en [Figma](https://figma.com)
2. Crea frames con las dimensiones especificadas
3. Diseña los íconos
4. Exporta como PNG

### Opción 2: Usar Canva

1. Ve a [Canva](https://canva.com)
2. Crea un diseño personalizado con las dimensiones
3. Usa sus plantillas de íconos
4. Descarga como PNG

### Opción 3: Usar un Generador Online

- **App Icon Generator**: https://www.appicon.co/
- **MakeAppIcon**: https://makeappicon.com/
- **Icon.kitchen**: https://icon.kitchen/

### Opción 4: Placeholder por Ahora

Si necesitas empezar rápido, puedes usar placeholders:

1. Crea imágenes con fondo de color sólido
2. Agrega un emoji grande (🏥) en el centro
3. Guarda con las dimensiones correctas

---

## 📦 INSTALACIÓN DE ASSETS

Una vez que tengas los assets:

1. Crea la carpeta `assets/` en la raíz de `mobile/`:
   ```bash
   cd mobile
   mkdir assets
   ```

2. Copia los archivos:
   ```
   mobile/
   ├── assets/
   │   ├── icon.png
   │   ├── splash.png
   │   ├── adaptive-icon.png
   │   └── favicon.png
   ```

3. Verifica que `app.json` apunte a estos archivos:
   ```json
   {
     "expo": {
       "icon": "./assets/icon.png",
       "splash": {
         "image": "./assets/splash.png"
       },
       "android": {
         "adaptiveIcon": {
           "foregroundImage": "./assets/adaptive-icon.png"
         }
       },
       "web": {
         "favicon": "./assets/favicon.png"
       }
     }
   }
   ```

---

## ⚠️ IMPORTANTE

**TEMPORAL**: Si no tienes los assets ahora, la app funcionará igual pero:
- No tendrá ícono personalizado
- Mostrará el ícono por defecto de Expo
- El splash screen será genérico

**Para compilar el APK final**, deberás tener los assets reales.

---

## 🎨 PALETA DE COLORES SUGERIDA

Para mantener consistencia visual:

```
Primario:   #007AFF (Azul iOS)
Secundario: #4CAF50 (Verde Médico)
Acento:     #FF9800 (Naranja)
Error:      #F44336 (Rojo)
Fondo:      #FFFFFF (Blanco)
Texto:      #212121 (Gris oscuro)
```

---

## 📚 RECURSOS

- **Expo Asset Docs**: https://docs.expo.dev/guides/assets/
- **App Icon Guidelines**: https://developer.apple.com/design/human-interface-guidelines/app-icons
- **Android Icon Guidelines**: https://developer.android.com/guide/practices/ui_guidelines/icon_design_adaptive

---

**Nota**: Los assets son opcionales para desarrollo, pero obligatorios para producción.
