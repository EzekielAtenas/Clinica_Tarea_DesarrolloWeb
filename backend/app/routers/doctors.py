"""
Router de Doctores
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.auth import get_current_user, get_current_admin_user, get_password_hash
from app.database import get_db
from app.models import Doctor, Specialty, User, UserRole
from app.schemas import (
    DoctorCreate,
    DoctorUpdate,
    DoctorResponse,
    MessageResponse
)


router = APIRouter(prefix="/doctors", tags=["Doctores"])


@router.get("/", response_model=List[DoctorResponse])
async def get_doctors(
    skip: int = 0,
    limit: int = 100,
    specialty_id: int = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Listar todos los doctores activos.
    
    Parámetros opcionales:
    - **specialty_id**: Filtrar por especialidad
    """
    query = select(Doctor).options(selectinload(Doctor.specialty)).where(Doctor.is_active == True)
    
    if specialty_id:
        query = query.where(Doctor.specialty_id == specialty_id)
    
    query = query.offset(skip).limit(limit)
    
    result = await db.execute(query)
    doctors = result.scalars().all()
    return doctors


@router.get("/{doctor_id}", response_model=DoctorResponse)
async def get_doctor(
    doctor_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Obtener un doctor por ID.
    """
    result = await db.execute(
        select(Doctor)
        .options(selectinload(Doctor.specialty))
        .where(Doctor.id == doctor_id)
    )
    doctor = result.scalar_one_or_none()
    
    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Doctor no encontrado"
        )
    
    return doctor


@router.post("/", response_model=DoctorResponse, status_code=status.HTTP_201_CREATED)
async def create_doctor(
    doctor_data: DoctorCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Crear un nuevo doctor.
    
    Solo administradores pueden crear doctores.
    
    - Si convert_patient=False: Crea un nuevo doctor y opcionalmente un usuario asociado
    - Si convert_patient=True: Convierte un paciente existente (con el RUT) a doctor
    """
    # Verificar que la especialidad existe
    result = await db.execute(
        select(Specialty).where(Specialty.id == doctor_data.specialty_id)
    )
    specialty = result.scalar_one_or_none()
    
    if not specialty:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Especialidad no encontrada"
        )
    
    # Buscar si ya existe un usuario con ese RUT
    result = await db.execute(
        select(User).where(User.rut == doctor_data.rut)
    )
    existing_user = result.scalar_one_or_none()
    
    # Buscar si ya existe un doctor con ese RUT
    result = await db.execute(
        select(Doctor).where(Doctor.rut == doctor_data.rut)
    )
    existing_doctor = result.scalar_one_or_none()
    
    # Caso 1: Convertir paciente existente a doctor
    if doctor_data.convert_patient:
        if not existing_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No existe un usuario con ese RUT para convertir"
            )
        
        # Verificar que sea paciente
        if existing_user.role != UserRole.PATIENT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"El usuario con ese RUT es {existing_user.role}, no paciente. No se puede convertir."
            )
        
        # Verificar que no exista ya un doctor con ese RUT
        if existing_doctor:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ya existe un doctor registrado con ese RUT"
            )
        
        # Cambiar rol del usuario a doctor
        existing_user.role = UserRole.DOCTOR
        await db.commit()
        await db.refresh(existing_user)
        
        # Crear el doctor
        doctor_data_dict = doctor_data.model_dump(exclude={'password', 'convert_patient'})
        new_doctor = Doctor(**doctor_data_dict)
        db.add(new_doctor)
        await db.commit()
        await db.refresh(new_doctor)
        await db.refresh(new_doctor, ['specialty'])
        
        return new_doctor
    
    # Caso 2: Crear nuevo doctor (sin convertir)
    else:
        # Verificar si el RUT ya existe en Doctor
        if existing_doctor:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ya existe un doctor con ese RUT"
            )
        
        # Si existe un paciente con ese RUT y no se quiere convertir, dar opción
        if existing_user and existing_user.role == UserRole.PATIENT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ya existe un paciente con ese RUT. Use convert_patient=true para convertirlo a doctor."
            )
        
        # Si se proporciona contraseña, crear usuario doctor si no existe
        if doctor_data.password:
            if not existing_user:
                # Crear nuevo usuario con rol doctor
                hashed_password = get_password_hash(doctor_data.password)
                new_user = User(
                    name=doctor_data.name,
                    rut=doctor_data.rut,
                    email=doctor_data.email or f"doctor_{doctor_data.rut}@clinica.local",
                    hashed_password=hashed_password,
                    role=UserRole.DOCTOR,
                    is_active=True
                )
                db.add(new_user)
                await db.commit()
                await db.refresh(new_user)
        
        # Crear el doctor
        doctor_data_dict = doctor_data.model_dump(exclude={'password', 'convert_patient'})
        new_doctor = Doctor(**doctor_data_dict)
        db.add(new_doctor)
        await db.commit()
        await db.refresh(new_doctor)
        await db.refresh(new_doctor, ['specialty'])
        
        return new_doctor


@router.put("/{doctor_id}", response_model=DoctorResponse)
async def update_doctor(
    doctor_id: int,
    doctor_data: DoctorUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Actualizar un doctor.
    
    Solo administradores pueden actualizar doctores.
    """
    result = await db.execute(
        select(Doctor)
        .options(selectinload(Doctor.specialty))
        .where(Doctor.id == doctor_id)
    )
    doctor = result.scalar_one_or_none()
    
    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Doctor no encontrado"
        )
    
    # Actualizar solo los campos proporcionados
    update_data = doctor_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(doctor, field, value)
    
    await db.commit()
    await db.refresh(doctor)
    
    return doctor


@router.delete("/{doctor_id}", response_model=MessageResponse)
async def delete_doctor(
    doctor_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Eliminar un doctor completamente.
    
    Solo administradores pueden eliminar doctores.
    
    Cuando se elimina un doctor:
    - Se elimina el registro del doctor
    - Se elimina el usuario asociado (si es doctor)
    - Se eliminan todas sus citas
    """
    result = await db.execute(
        select(Doctor).where(Doctor.id == doctor_id)
    )
    doctor = result.scalar_one_or_none()
    
    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Doctor no encontrado"
        )
    
    try:
        # Obtener el usuario asociado al doctor
        result = await db.execute(
            select(User).where(User.rut == doctor.rut)
        )
        user = result.scalar_one_or_none()
        
        if user and user.role == UserRole.DOCTOR:
            # Eliminar todas las citas del doctor
            from sqlalchemy import delete
            from app.models import Appointment
            await db.execute(
                delete(Appointment).where(Appointment.doctor_id == doctor.id)
            )
            
            # Eliminar el doctor
            await db.delete(doctor)
            
            # Eliminar el usuario
            await db.delete(user)
        else:
            # Si no hay usuario o no es doctor, solo eliminar el registro doctor
            await db.delete(doctor)
        
        await db.commit()
        
        return {
            "message": f"Doctor {doctor.name} eliminado exitosamente"
        }
        
    except Exception as e:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al eliminar doctor: {str(e)}"
        )

