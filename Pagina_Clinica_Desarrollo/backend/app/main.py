"""
Sistema de Citas Médicas - Backend API con FastAPI
Autor: Desarrollo Web y Móvil
Versión: 1.0.0
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database import init_db, close_db
from app.routers import auth, appointments, doctors, specialties, users


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Gestor de ciclo de vida de la aplicación.
    Se ejecuta al iniciar y cerrar el servidor.
    """
    # Startup
    print("🚀 Iniciando Sistema de Citas Médicas API...")
    print(f"📝 Versión: {settings.APP_VERSION}")
    print(f"🔧 Debug Mode: {settings.DEBUG}")
    
    # Inicializar base de datos (solo para desarrollo)
    # En producción, usar Alembic para migraciones
    if settings.DEBUG:
        print("🗃️  Inicializando base de datos...")
        await init_db()
    
    print("✅ API lista para recibir peticiones")
    print(f"📚 Documentación disponible en: http://localhost:8000/docs")
    
    yield
    
    # Shutdown
    print("🛑 Cerrando conexiones...")
    await close_db()
    print("👋 API cerrada correctamente")


# Crear instancia de FastAPI
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="""
    ## Sistema de Citas Médicas para Consultorio de Barrio
    
    API REST completa para gestión de citas médicas con autenticación JWT.
    
    ### Características principales:
    * 🔐 **Autenticación JWT** - Login y registro de usuarios
    * 👥 **Roles de usuario** - Pacientes y Administradores
    * 📅 **Gestión de citas** - CRUD completo de citas médicas
    * 👨‍⚕️ **Gestión de doctores** - CRUD completo de doctores
    * 🏥 **Especialidades médicas** - CRUD completo de especialidades
    * 🔒 **Endpoints protegidos** - Autorización por roles
    * 📝 **Validaciones** - Schemas Pydantic con validaciones robustas
    * 🗃️ **Base de datos** - PostgreSQL con SQLAlchemy 2.0 async
    * 🐳 **Dockerizado** - Fácil deployment con Docker Compose
    
    ### Flujo de autenticación:
    1. Registrar usuario en `/auth/register`
    2. Login en `/auth/login` (devuelve token JWT)
    3. Usar token en header: `Authorization: Bearer <token>`
    4. Acceder a endpoints protegidos
    
    ### Roles y permisos:
    * **patient**: Puede gestionar sus propias citas
    * **admin**: Puede gestionar todas las citas, doctores y especialidades
    """,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)


# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins_list(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Registrar routers con prefijo /api/v1
app.include_router(auth.router, prefix="/api/v1")
app.include_router(appointments.router, prefix="/api/v1")
app.include_router(doctors.router, prefix="/api/v1")
app.include_router(specialties.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")


@app.get("/", tags=["Root"])
async def root():
    """
    Endpoint raíz - Información de la API
    """
    return {
        "message": "Sistema de Citas Médicas API",
        "version": settings.APP_VERSION,
        "status": "online",
        "docs": "/docs",
        "redoc": "/redoc",
        "endpoints": {
            "auth": "/api/v1/auth",
            "appointments": "/api/v1/appointments",
            "doctors": "/api/v1/doctors",
            "specialties": "/api/v1/specialties",
            "users": "/api/v1/users"
        }
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """
    Health check endpoint - Verificar estado de la API
    """
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION
    }


if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )
