# Sistema de Citas Médicas - Ionic Angular

Aplicación móvil/web desarrollada con **Ionic Framework** y **Angular** para la gestión de citas médicas en un consultorio. Incluye integración con APIs externas para noticias de salud y clima.

## 🚀 Características Principales

### Funcionalidades Core
- ✅ **Autenticación de usuarios** (Pacientes y Administradores)
- ✅ **Gestión de citas médicas** (Crear, editar, cancelar)
- ✅ **Filtrado avanzado** por especialidad, médico, estado y fecha
- ✅ **Persistencia local** con Ionic Storage
- ✅ **Interfaz responsiva** para móviles y web

### Integración con APIs Externas
- 🌤️ **API de Clima** - OpenWeatherMap
  - Información meteorológica en tiempo real
  - Útil para pacientes que planean visitas
  
- 📰 **API de Noticias de Salud** - NewsAPI
  - Últimas noticias sobre salud y medicina
  - Contenido educativo para pacientes

## 📋 Requisitos Previos

- **Node.js** (v16 o superior) - [Descargar aquí](https://nodejs.org/)
- **npm** (incluido con Node.js)
- **Ionic CLI** (se instalará en el proceso)

## 🔧 Instalación

### 1. Instalar Ionic CLI globalmente

```powershell
npm install -g @ionic/cli
```

### 2. Navegar al directorio del proyecto

```powershell
cd c:\Users\olmed\OneDrive\Escritorio\Actividad\TrabajoDwm1-master\ionic-app
```

### 3. Instalar dependencias

```powershell
npm install
```

Este comando instalará todas las dependencias listadas en `package.json`, incluyendo:
- Angular 17
- Ionic Framework 7
- Ionic Storage
- Capacitor (para compilación móvil)
- RxJS para manejo de observables

### 4. Configurar APIs Externas (Opcional pero Recomendado)

#### API de Clima (OpenWeatherMap)
1. Regístrate en: https://openweathermap.org/api
2. Obtén tu API key gratuita
3. Edita `src/environments/environment.ts`:
   ```typescript
   weatherApiKey: 'TU_API_KEY_AQUI'
   ```

#### API de Noticias (NewsAPI)
1. Regístrate en: https://newsapi.org/
2. Obtén tu API key gratuita
3. Edita `src/environments/environment.ts`:
   ```typescript
   newsApiKey: 'TU_API_KEY_AQUI'
   ```

**Nota:** Si no configuras las API keys, la aplicación usará datos de prueba (mock data).

## 🏃‍♂️ Ejecutar la Aplicación

### Modo Desarrollo (Navegador Web)

```powershell
ionic serve
```

O alternativamente:

```powershell
npm start
```

La aplicación se abrirá automáticamente en tu navegador en `http://localhost:8100`

### Modo Desarrollo con Live Reload

```powershell
ionic serve --lab
```

Esto abrirá Ionic Lab que muestra la app en múltiples dispositivos simultáneamente.

## 👤 Credenciales de Prueba

### Cuenta de Paciente
- **RUT:** 11.111.111-1
- **Contraseña:** paciente123
- **Permisos:** Ver y gestionar solo sus propias citas

### Cuenta de Administrador
- **RUT:** 22.222.222-2
- **Contraseña:** admin123
- **Permisos:** Ver y gestionar todas las citas del sistema

## 📱 Compilación para Móviles

### Android

1. Agregar plataforma Android:
```powershell
ionic cap add android
```

2. Compilar el proyecto:
```powershell
ionic build
```

3. Sincronizar con Capacitor:
```powershell
ionic cap sync android
```

4. Abrir en Android Studio:
```powershell
ionic cap open android
```

### iOS (requiere macOS)

1. Agregar plataforma iOS:
```powershell
ionic cap add ios
```

2. Compilar el proyecto:
```powershell
ionic build
```

3. Sincronizar con Capacitor:
```powershell
ionic cap sync ios
```

4. Abrir en Xcode:
```powershell
ionic cap open ios
```

## 🏗️ Estructura del Proyecto

```
ionic-app/
├── src/
│   ├── app/
│   │   ├── guards/           # Guards de autenticación
│   │   │   └── auth.guard.ts
│   │   ├── models/           # Interfaces TypeScript
│   │   │   └── models.ts
│   │   ├── pages/            # Páginas de la app
│   │   │   ├── login/        # Página de inicio de sesión
│   │   │   ├── register/     # Página de registro
│   │   │   ├── home/         # Dashboard principal
│   │   │   ├── new-appointment/
│   │   │   └── edit-appointment/
│   │   ├── services/         # Servicios Angular
│   │   │   ├── auth.service.ts      # Autenticación
│   │   │   ├── data.service.ts      # Gestión de datos
│   │   │   └── external-api.service.ts  # APIs externas
│   │   ├── app-routing.module.ts
│   │   ├── app.module.ts
│   │   └── app.component.ts
│   ├── assets/               # Recursos estáticos
│   ├── environments/         # Configuración de entornos
│   ├── theme/                # Estilos globales
│   ├── global.scss
│   ├── index.html
│   └── main.ts
├── angular.json
├── capacitor.config.ts
├── ionic.config.json
├── package.json
└── tsconfig.json
```

## 🔌 APIs Utilizadas

### 1. OpenWeatherMap API
- **Propósito:** Información meteorológica
- **Endpoint:** `https://api.openweathermap.org/data/2.5/weather`
- **Beneficio:** Permite a los pacientes conocer el clima antes de asistir a sus citas
- **Documentación:** https://openweathermap.org/api

### 2. NewsAPI
- **Propósito:** Noticias sobre salud y medicina
- **Endpoint:** `https://newsapi.org/v2/everything`
- **Beneficio:** Mantiene informados a los pacientes sobre novedades médicas
- **Documentación:** https://newsapi.org/docs

## 💾 Almacenamiento de Datos

La aplicación utiliza **Ionic Storage** que proporciona:
- Persistencia local de datos
- Compatibilidad multiplataforma
- API simple basada en promesas
- Almacenamiento seguro

Los datos almacenados incluyen:
- Usuarios registrados
- Citas médicas
- Especialidades médicas
- Listado de doctores
- Sesión del usuario actual

## 🛠️ Tecnologías Utilizadas

- **Ionic Framework 7** - Framework de UI multiplataforma
- **Angular 17** - Framework de desarrollo web
- **TypeScript** - Lenguaje de programación
- **Capacitor 5** - Runtime nativo para aplicaciones móviles
- **Ionic Storage** - Persistencia de datos
- **RxJS** - Programación reactiva
- **HttpClient** - Consumo de APIs REST

## 📝 Scripts Disponibles

- `npm start` - Inicia el servidor de desarrollo
- `npm run build` - Compila la aplicación para producción
- `npm run watch` - Compila en modo watch
- `npm test` - Ejecuta las pruebas unitarias
- `npm run lint` - Ejecuta el linter
- `ionic serve` - Inicia servidor con Ionic CLI
- `ionic build` - Compila con Ionic CLI

## 🐛 Solución de Problemas

### Error: "Cannot find module '@angular/core'"
```powershell
npm install
```

### La aplicación no se inicia
```powershell
# Limpiar caché y reinstalar
rm -rf node_modules
npm install
ionic serve
```

### Errores de compilación en Android/iOS
```powershell
# Sincronizar nuevamente
ionic build
ionic cap sync
```

## 🔐 Seguridad

- Las contraseñas se almacenan en texto plano solo con fines de demostración
- En producción, implementar hash de contraseñas (bcrypt, etc.)
- Las API keys deben configurarse en variables de entorno
- Implementar HTTPS en producción

## 📚 Recursos Adicionales

- [Documentación de Ionic](https://ionicframework.com/docs)
- [Documentación de Angular](https://angular.io/docs)
- [Capacitor Docs](https://capacitorjs.com/docs)
- [Ionic Storage](https://github.com/ionic-team/ionic-storage)

## 👥 Créditos

Desarrollado para el Consultorio de Barrio como parte del proyecto de Desarrollo Web y Móvil.

## 📄 Licencia

Este proyecto es de uso educativo y de demostración.

---

## 🎯 Próximos Pasos Sugeridos

1. ✅ Configurar las API keys en `environment.ts`
2. ✅ Ejecutar `npm install` para instalar dependencias
3. ✅ Iniciar la aplicación con `ionic serve`
4. ✅ Probar con las credenciales de prueba
5. 🔜 Personalizar estilos y colores según necesidades
6. 🔜 Agregar más funcionalidades (notificaciones, recordatorios, etc.)
7. 🔜 Compilar para Android/iOS

---

**¡Disfruta desarrollando con Ionic! 🚀**
