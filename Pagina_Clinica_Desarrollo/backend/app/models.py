"""
Modelos SQLAlchemy para el Sistema de Citas Médicas
Usando SQLAlchemy 2.0 con estilo declarativo moderno
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, DateTime, Enum as SQLEnum, ForeignKey, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
import enum


class Base(DeclarativeBase):
    """Clase base para todos los modelos"""
    pass


class UserRole(str, enum.Enum):
    """Roles de usuario en el sistema"""
    PATIENT = "patient"
    ADMIN = "admin"
    DOCTOR = "doctor"


class AppointmentStatus(str, enum.Enum):
    """Estados posibles de una cita médica"""
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"
    COMPLETED = "completed"
    PENDING = "pending"


class User(Base):
    """
    Modelo de Usuario - Puede ser Paciente, Doctor o Administrador
    """
    __tablename__ = "users"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    rut: Mapped[str] = mapped_column(String(12), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(
        SQLEnum(UserRole, native_enum=False),
        default=UserRole.PATIENT,
        nullable=False
    )
    is_active: Mapped[bool] = mapped_column(default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[Optional[datetime]] = mapped_column(DateTime, onupdate=datetime.utcnow)
    
    # Relaciones
    appointments: Mapped[list["Appointment"]] = relationship(
        back_populates="patient",
        cascade="all, delete-orphan"
    )
    
    def __repr__(self):
        return f"<User(id={self.id}, name={self.name}, rut={self.rut}, role={self.role})>"


class Specialty(Base):
    """
    Modelo de Especialidad Médica
    """
    __tablename__ = "specialties"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    is_active: Mapped[bool] = mapped_column(default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relaciones
    doctors: Mapped[list["Doctor"]] = relationship(
        back_populates="specialty",
        cascade="all, delete-orphan"
    )
    
    def __repr__(self):
        return f"<Specialty(id={self.id}, name={self.name})>"


class Doctor(Base):
    """
    Modelo de Doctor/Médico
    """
    __tablename__ = "doctors"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    rut: Mapped[str] = mapped_column(String(12), unique=True, nullable=False)
    specialty_id: Mapped[int] = mapped_column(ForeignKey("specialties.id"), nullable=False)
    email: Mapped[Optional[str]] = mapped_column(String(255))
    phone: Mapped[Optional[str]] = mapped_column(String(20))
    is_active: Mapped[bool] = mapped_column(default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    
    # Relaciones
    specialty: Mapped["Specialty"] = relationship(back_populates="doctors")
    appointments: Mapped[list["Appointment"]] = relationship(
        back_populates="doctor",
        cascade="all, delete-orphan"
    )
    
    def __repr__(self):
        return f"<Doctor(id={self.id}, name={self.name}, specialty_id={self.specialty_id})>"


class Appointment(Base):
    """
    Modelo de Cita Médica
    """
    __tablename__ = "appointments"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    patient_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    doctor_id: Mapped[int] = mapped_column(ForeignKey("doctors.id"), nullable=False)
    date: Mapped[str] = mapped_column(String(10), nullable=False)  # Formato: YYYY-MM-DD
    time: Mapped[str] = mapped_column(String(5), nullable=False)   # Formato: HH:MM
    status: Mapped[AppointmentStatus] = mapped_column(
        SQLEnum(AppointmentStatus, native_enum=False),
        default=AppointmentStatus.PENDING,
        nullable=False
    )
    notes: Mapped[Optional[str]] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[Optional[datetime]] = mapped_column(DateTime, onupdate=datetime.utcnow)
    
    # Relaciones
    patient: Mapped["User"] = relationship(back_populates="appointments")
    doctor: Mapped["Doctor"] = relationship(back_populates="appointments")
    
    def __repr__(self):
        return f"<Appointment(id={self.id}, patient_id={self.patient_id}, doctor_id={self.doctor_id}, date={self.date}, time={self.time})>"
