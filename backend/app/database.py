"""
Configuración de la base de datos con SQLAlchemy 2.0 AsyncSession
"""
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.pool import NullPool
from app.core.config import settings


# Crear motor asíncrono de SQLAlchemy
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,  # Log de queries SQL en modo debug
    poolclass=NullPool,   # Importante para evitar problemas con conexiones asíncronas
    future=True
)

# Session factory para crear sesiones async
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,  # Importante para acceder a objetos fuera de la sesión
    autocommit=False,
    autoflush=False
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Dependency para obtener una sesión de base de datos.
    Se usa en los endpoints de FastAPI con Depends(get_db)
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db():
    """
    Inicializar la base de datos creando todas las tablas y poblándolas con seed data.
    Usar solo en desarrollo. En producción usar Alembic.
    """
    from app.models import Base
    from app.seed_data import seed_database
    
    async with engine.begin() as conn:
        # Crear todas las tablas
        await conn.run_sync(Base.metadata.create_all)
        print("✅ Base de datos inicializada correctamente")
    
    # Ejecutar seed data
    try:
        await seed_database()
    except Exception as e:
        print(f"⚠️  Error al ejecutar seed: {e}")


async def close_db():
    """
    Cerrar todas las conexiones de la base de datos.
    """
    await engine.dispose()
    print("✅ Conexiones de base de datos cerradas")
