"""
Schemas Pydantic para validación de requests y responses
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, field_validator, validator
from app.models import UserRole, AppointmentStatus


# ========================
# USER SCHEMAS
# ========================

class UserBase(BaseModel):
    """Schema base para User"""
    name: str = Field(..., min_length=2, max_length=100, description="Nombre completo del usuario")
    rut: str = Field(..., min_length=9, max_length=12, description="RUT chileno con formato XX.XXX.XXX-X")
    email: EmailStr = Field(..., description="Email válido")
    role: UserRole = Field(default=UserRole.PATIENT, description="Rol: patient o admin")


class UserCreate(UserBase):
    """Schema para crear un nuevo usuario (registro)"""
    password: str = Field(..., min_length=6, max_length=50, description="Contraseña (mínimo 6 caracteres)")
    
    @field_validator('rut')
    @classmethod
    def validate_rut_format(cls, v: str) -> str:
        """Validar formato básico del RUT chileno"""
        # Eliminar puntos y guiones para validación
        rut_clean = v.replace('.', '').replace('-', '')
        if not (8 <= len(rut_clean) <= 9):
            raise ValueError('RUT debe tener entre 8 y 9 caracteres')
        return v


class UserLogin(BaseModel):
    """Schema para login (acepta RUT o email)"""
    rut: str | None = Field(None, description="RUT del usuario")
    email: EmailStr | None = Field(None, description="Email del usuario")
    password: str = Field(..., description="Contraseña")
    
    @validator('rut')
    def validate_credentials(cls, v, values):
        """Validar que se proporcione al menos RUT o email"""
        if not v and not values.get('email'):
            raise ValueError('Debe proporcionar RUT o email')
        return v


class FirebaseLoginRequest(BaseModel):
    """Schema para login con Firebase"""
    firebase_token: str = Field(..., description="Firebase ID Token")
    email: EmailStr = Field(..., description="Email del usuario")
    name: str = Field(..., min_length=2, description="Nombre del usuario")


class UserUpdate(BaseModel):
    """Schema para actualizar usuario"""
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    is_active: Optional[bool] = None


class UserResponse(UserBase):
    """Schema de respuesta con datos del usuario (sin contraseña)"""
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    """Schema para el token JWT"""
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Schema para los datos dentro del token"""
    user_id: Optional[int] = None
    rut: Optional[str] = None


# ========================
# SPECIALTY SCHEMAS
# ========================

class SpecialtyBase(BaseModel):
    """Schema base para Specialty"""
    name: str = Field(..., min_length=3, max_length=100, description="Nombre de la especialidad")
    description: Optional[str] = Field(None, description="Descripción de la especialidad")


class SpecialtyCreate(SpecialtyBase):
    """Schema para crear especialidad"""
    pass


class SpecialtyUpdate(BaseModel):
    """Schema para actualizar especialidad"""
    name: Optional[str] = Field(None, min_length=3, max_length=100)
    description: Optional[str] = None
    is_active: Optional[bool] = None


class SpecialtyResponse(SpecialtyBase):
    """Schema de respuesta de especialidad"""
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# ========================
# DOCTOR SCHEMAS
# ========================

class DoctorBase(BaseModel):
    """Schema base para Doctor"""
    name: str = Field(..., min_length=2, max_length=100, description="Nombre completo del doctor")
    rut: str = Field(..., min_length=9, max_length=12, description="RUT del doctor")
    specialty_id: int = Field(..., gt=0, description="ID de la especialidad")
    email: Optional[str] = Field(None, max_length=255, description="Email del doctor")
    phone: Optional[str] = Field(None, max_length=20, description="Teléfono de contacto")
    
    @field_validator('email')
    @classmethod
    def validate_email_format(cls, v: Optional[str]) -> Optional[str]:
        """Validar formato de email si se proporciona"""
        if v and v.strip():  # Solo validar si tiene valor
            if '@' not in v or '.' not in v:
                raise ValueError('Email debe ser válido')
            return v
        return None  # Retornar None si está vacío


class DoctorCreate(DoctorBase):
    """Schema para crear doctor"""
    password: Optional[str] = Field(None, min_length=6, max_length=50, description="Contraseña del doctor (opcional)")
    convert_patient: Optional[bool] = Field(False, description="Si es True, convierte un paciente existente a doctor")


class DoctorUpdate(BaseModel):
    """Schema para actualizar doctor"""
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    specialty_id: Optional[int] = Field(None, gt=0)
    email: Optional[str] = Field(None, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    is_active: Optional[bool] = None
    
    @field_validator('email')
    @classmethod
    def validate_email_format(cls, v: Optional[str]) -> Optional[str]:
        """Validar formato de email si se proporciona"""
        if v and v.strip():
            if '@' not in v or '.' not in v:
                raise ValueError('Email debe ser válido')
            return v
        return None


class DoctorResponse(DoctorBase):
    """Schema de respuesta de doctor"""
    id: int
    is_active: bool
    created_at: datetime
    specialty: SpecialtyResponse
    
    class Config:
        from_attributes = True


# ========================
# APPOINTMENT SCHEMAS
# ========================

class AppointmentBase(BaseModel):
    """Schema base para Appointment"""
    doctor_id: int = Field(..., gt=0, description="ID del doctor")
    date: str = Field(..., pattern=r'^\d{4}-\d{2}-\d{2}$', description="Fecha en formato YYYY-MM-DD")
    time: str = Field(..., pattern=r'^\d{2}:\d{2}$', description="Hora en formato HH:MM")
    notes: Optional[str] = Field(None, max_length=500, description="Notas adicionales")


class AppointmentCreate(AppointmentBase):
    """Schema para crear cita (el patient_id se obtiene del token)"""
    pass


class AppointmentUpdate(BaseModel):
    """Schema para actualizar cita"""
    doctor_id: Optional[int] = Field(None, gt=0)
    date: Optional[str] = Field(None, pattern=r'^\d{4}-\d{2}-\d{2}$')
    time: Optional[str] = Field(None, pattern=r'^\d{2}:\d{2}$')
    status: Optional[AppointmentStatus] = None
    notes: Optional[str] = Field(None, max_length=500)


class AppointmentResponse(AppointmentBase):
    """Schema de respuesta de cita"""
    id: int
    patient_id: int
    status: AppointmentStatus
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    # Datos relacionados (simplificados para compatibilidad con Ionic)
    patient_name: Optional[str] = None
    patient_rut: Optional[str] = None
    patient_email: Optional[str] = None
    doctor_name: Optional[str] = None
    specialty: Optional[str] = None
    
    class Config:
        from_attributes = True


class AppointmentDetailResponse(AppointmentResponse):
    """Schema de respuesta detallada de cita con relaciones completas"""
    patient: UserResponse
    doctor: DoctorResponse
    
    class Config:
        from_attributes = True


# ========================
# GENERIC RESPONSES
# ========================

class MessageResponse(BaseModel):
    """Schema genérico para respuestas simples"""
    message: str
    detail: Optional[str] = None


class ErrorResponse(BaseModel):
    """Schema para respuestas de error"""
    error: str
    detail: Optional[str] = None
    status_code: int
