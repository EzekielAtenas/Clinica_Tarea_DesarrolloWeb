"""
Router de Especialidades Médicas
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_user, get_current_admin_user
from app.database import get_db
from app.models import Specialty, User
from app.schemas import (
    SpecialtyCreate,
    SpecialtyUpdate,
    SpecialtyResponse,
    MessageResponse
)


router = APIRouter(prefix="/specialties", tags=["Especialidades"])


@router.get("/", response_model=List[SpecialtyResponse])
async def get_specialties(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Listar todas las especialidades médicas activas.
    
    Requiere autenticación.
    """
    result = await db.execute(
        select(Specialty)
        .where(Specialty.is_active == True)
        .offset(skip)
        .limit(limit)
    )
    specialties = result.scalars().all()
    return specialties


@router.get("/{specialty_id}", response_model=SpecialtyResponse)
async def get_specialty(
    specialty_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Obtener una especialidad por ID.
    """
    result = await db.execute(
        select(Specialty).where(Specialty.id == specialty_id)
    )
    specialty = result.scalar_one_or_none()
    
    if not specialty:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Especialidad no encontrada"
        )
    
    return specialty


@router.post("/", response_model=SpecialtyResponse, status_code=status.HTTP_201_CREATED)
async def create_specialty(
    specialty_data: SpecialtyCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Crear una nueva especialidad.
    
    Solo administradores pueden crear especialidades.
    """
    # Verificar si ya existe
    result = await db.execute(
        select(Specialty).where(Specialty.name == specialty_data.name)
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe una especialidad con ese nombre"
        )
    
    new_specialty = Specialty(**specialty_data.model_dump())
    db.add(new_specialty)
    await db.commit()
    await db.refresh(new_specialty)
    
    return new_specialty


@router.put("/{specialty_id}", response_model=SpecialtyResponse)
async def update_specialty(
    specialty_id: int,
    specialty_data: SpecialtyUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Actualizar una especialidad.
    
    Solo administradores pueden actualizar especialidades.
    """
    result = await db.execute(
        select(Specialty).where(Specialty.id == specialty_id)
    )
    specialty = result.scalar_one_or_none()
    
    if not specialty:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Especialidad no encontrada"
        )
    
    # Actualizar solo los campos proporcionados
    update_data = specialty_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(specialty, field, value)
    
    await db.commit()
    await db.refresh(specialty)
    
    return specialty


@router.delete("/{specialty_id}", response_model=MessageResponse)
async def delete_specialty(
    specialty_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Eliminar (desactivar) una especialidad.
    
    Solo administradores pueden eliminar especialidades.
    """
    result = await db.execute(
        select(Specialty).where(Specialty.id == specialty_id)
    )
    specialty = result.scalar_one_or_none()
    
    if not specialty:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Especialidad no encontrada"
        )
    
    specialty.is_active = False
    await db.commit()
    
    return {
        "message": "Especialidad eliminada exitosamente",
        "detail": f"Especialidad {specialty.name} desactivada"
    }
