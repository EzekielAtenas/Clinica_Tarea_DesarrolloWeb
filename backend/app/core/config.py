"""
Configuración centralizada de la aplicación usando Pydantic Settings
"""
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    """
    Configuración de la aplicación.
    Lee las variables de entorno del archivo .env
    """
    
    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True
    )
    
    # Database
    DATABASE_URL: str = Field(
        default="postgresql+asyncpg://medico_user:medico_password@localhost:5432/sistema_citas_db",
        description="URL de conexión a PostgreSQL"
    )
    POSTGRES_USER: str = Field(default="medico_user")
    POSTGRES_PASSWORD: str = Field(default="medico_password")
    POSTGRES_DB: str = Field(default="sistema_citas_db")
    
    # JWT
    SECRET_KEY: str = Field(
        default="super_secret_key_change_in_production",
        description="Clave secreta para firmar JWT"
    )
    ALGORITHM: str = Field(default="HS256", description="Algoritmo de encriptación JWT")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=30, description="Duración del token en minutos")
    
    # Application
    APP_NAME: str = Field(default="Sistema de Citas Médicas API")
    APP_VERSION: str = Field(default="1.0.0")
    DEBUG: bool = Field(default=True)
    
    # CORS - String separado por comas
    CORS_ORIGINS: str = Field(
        default="http://localhost:8100,http://localhost:4200,http://localhost:3000",
        description="Orígenes permitidos para CORS (separados por comas)"
    )
    
    def get_cors_origins_list(self) -> List[str]:
        """Obtener lista de orígenes CORS desde el string"""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(',') if origin.strip()]


# Instancia global de configuración
settings = Settings()
