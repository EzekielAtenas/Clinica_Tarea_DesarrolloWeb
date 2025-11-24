"""
Router de Citas Médicas (Appointments)
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.auth import get_current_user, get_current_admin_user
from app.database import get_db
from app.models import Appointment, Doctor, User, UserRole, AppointmentStatus
from app.schemas import (
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentResponse,
    MessageResponse
)


router = APIRouter(prefix="/appointments", tags=["Citas Médicas"])


@router.get("/", response_model=List[AppointmentResponse])
async def get_appointments(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Listar citas médicas.
    
    - **Pacientes**: Solo ven sus propias citas
    - **Doctores**: Solo ven sus propias citas asignadas
    - **Administradores**: Ven todas las citas
    """
    query = select(Appointment).options(
        selectinload(Appointment.patient),
        selectinload(Appointment.doctor).selectinload(Doctor.specialty)
    )
    
    # Filtrar según el rol del usuario
    if current_user.role == UserRole.PATIENT:
        # Pacientes solo ven sus citas
        query = query.where(Appointment.patient_id == current_user.id)
    elif current_user.role == UserRole.DOCTOR:
        # Doctores solo ven citas asignadas a ellos
        # Primero buscar si hay un doctor con este usuario
        doctor_result = await db.execute(
            select(Doctor).where(Doctor.rut == current_user.rut)
        )
        doctor = doctor_result.scalar_one_or_none()
        if doctor:
            query = query.where(Appointment.doctor_id == doctor.id)
        else:
            # Si no hay doctor asociado, no mostrar citas
            query = query.where(Appointment.id == -1)  # Condición que siempre es falsa
    # Si es admin, mostrar todas las citas (sin filtro adicional)
    
    query = query.offset(skip).limit(limit)
    
    result = await db.execute(query)
    appointments = result.scalars().all()
    
    # Enriquecer la respuesta con datos relacionados para compatibilidad con Ionic
    response = []
    for apt in appointments:
        apt_dict = {
            "id": apt.id,
            "patient_id": apt.patient_id,
            "doctor_id": apt.doctor_id,
            "date": apt.date,
            "time": apt.time,
            "status": apt.status,
            "notes": apt.notes,
            "created_at": apt.created_at,
            "updated_at": apt.updated_at,
            "patient_name": apt.patient.name,
            "patient_rut": apt.patient.rut,
            "patient_email": apt.patient.email,
            "doctor_name": apt.doctor.name,
            "specialty": apt.doctor.specialty.name
        }
        response.append(apt_dict)
    
    return response


@router.get("/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(
    appointment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Obtener una cita por ID.
    
    Los pacientes solo pueden ver sus propias citas.
    """
    result = await db.execute(
        select(Appointment)
        .options(
            selectinload(Appointment.patient),
            selectinload(Appointment.doctor).selectinload(Doctor.specialty)
        )
        .where(Appointment.id == appointment_id)
    )
    appointment = result.scalar_one_or_none()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cita no encontrada"
        )
    
    # Verificar permisos: pacientes solo ven sus citas
    if current_user.role == UserRole.PATIENT and appointment.patient_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para ver esta cita"
        )
    
    # Enriquecer respuesta
    return {
        "id": appointment.id,
        "patient_id": appointment.patient_id,
        "doctor_id": appointment.doctor_id,
        "date": appointment.date,
        "time": appointment.time,
        "status": appointment.status,
        "notes": appointment.notes,
        "created_at": appointment.created_at,
        "updated_at": appointment.updated_at,
        "patient_name": appointment.patient.name,
        "patient_rut": appointment.patient.rut,
        "patient_email": appointment.patient.email,
        "doctor_name": appointment.doctor.name,
        "specialty": appointment.doctor.specialty.name
    }


@router.post("/", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
async def create_appointment(
    appointment_data: AppointmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Crear una nueva cita médica.
    
    El paciente se asigna automáticamente del usuario autenticado.
    """
    # Verificar que el doctor existe
    result = await db.execute(
        select(Doctor)
        .options(selectinload(Doctor.specialty))
        .where(Doctor.id == appointment_data.doctor_id)
    )
    doctor = result.scalar_one_or_none()
    
    if not doctor or not doctor.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Doctor no encontrado o inactivo"
        )
    
    # Verificar que no exista una cita con el mismo doctor, fecha y hora (excluir citas canceladas)
    existing_result = await db.execute(
        select(Appointment).where(
            Appointment.doctor_id == appointment_data.doctor_id,
            Appointment.date == appointment_data.date,
            Appointment.time == appointment_data.time,
            Appointment.status != AppointmentStatus.CANCELLED
        )
    )
    existing_appointment = existing_result.scalar_one_or_none()
    
    if existing_appointment:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"El doctor {doctor.name} ya tiene una cita agendada a las {appointment_data.time} del {appointment_data.date}"
        )
    
    # Crear la cita con estado PENDING por defecto
    new_appointment = Appointment(
        patient_id=current_user.id,
        status=AppointmentStatus.PENDING,
        **appointment_data.model_dump()
    )
    
    db.add(new_appointment)
    await db.commit()
    await db.refresh(new_appointment)
    
    # Cargar relaciones
    await db.refresh(new_appointment, ['patient', 'doctor'])
    await db.refresh(new_appointment.doctor, ['specialty'])
    
    return {
        "id": new_appointment.id,
        "patient_id": new_appointment.patient_id,
        "doctor_id": new_appointment.doctor_id,
        "date": new_appointment.date,
        "time": new_appointment.time,
        "status": new_appointment.status,
        "notes": new_appointment.notes,
        "created_at": new_appointment.created_at,
        "updated_at": new_appointment.updated_at,
        "patient_name": new_appointment.patient.name,
        "patient_rut": new_appointment.patient.rut,
        "patient_email": new_appointment.patient.email,
        "doctor_name": new_appointment.doctor.name,
        "specialty": new_appointment.doctor.specialty.name
    }


@router.put("/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment(
    appointment_id: int,
    appointment_data: AppointmentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Actualizar una cita médica.
    
    - Pacientes: Solo pueden actualizar sus propias citas
    - Administradores: Pueden actualizar cualquier cita
    """
    result = await db.execute(
        select(Appointment)
        .options(
            selectinload(Appointment.patient),
            selectinload(Appointment.doctor).selectinload(Doctor.specialty)
        )
        .where(Appointment.id == appointment_id)
    )
    appointment = result.scalar_one_or_none()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cita no encontrada"
        )
    
    # Verificar permisos
    if current_user.role == UserRole.PATIENT and appointment.patient_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para modificar esta cita"
        )
    
    # Actualizar solo los campos proporcionados
    update_data = appointment_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(appointment, field, value)
    
    await db.commit()
    await db.refresh(appointment)
    
    return {
        "id": appointment.id,
        "patient_id": appointment.patient_id,
        "doctor_id": appointment.doctor_id,
        "date": appointment.date,
        "time": appointment.time,
        "status": appointment.status,
        "notes": appointment.notes,
        "created_at": appointment.created_at,
        "updated_at": appointment.updated_at,
        "patient_name": appointment.patient.name,
        "patient_rut": appointment.patient.rut,
        "patient_email": appointment.patient.email,
        "doctor_name": appointment.doctor.name,
        "specialty": appointment.doctor.specialty.name
    }


@router.delete("/{appointment_id}", response_model=MessageResponse)
async def delete_appointment(
    appointment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Eliminar una cita médica.
    
    - Pacientes: Solo pueden eliminar sus propias citas
    - Administradores: Pueden eliminar cualquier cita
    """
    result = await db.execute(
        select(Appointment).where(Appointment.id == appointment_id)
    )
    appointment = result.scalar_one_or_none()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cita no encontrada"
        )
    
    # Verificar permisos
    if current_user.role == UserRole.PATIENT and appointment.patient_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para eliminar esta cita"
        )
    
    await db.delete(appointment)
    await db.commit()
    
    return {
        "message": "Cita eliminada exitosamente",
        "detail": f"Cita del {appointment.date} a las {appointment.time} eliminada"
    }
