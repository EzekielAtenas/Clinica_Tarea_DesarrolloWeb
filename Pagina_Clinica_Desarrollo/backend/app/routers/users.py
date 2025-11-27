"""
Router de usuarios - Gestión de cuentas
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import get_current_admin_user
from app.database import get_db
from app.models import User, Doctor, Appointment, UserRole
from app.schemas import MessageResponse


router = APIRouter(prefix="/users", tags=["Usuarios"])


@router.delete("/{user_id}", response_model=MessageResponse, status_code=status.HTTP_200_OK)
async def delete_user(
    user_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Eliminar un usuario (paciente o doctor).
    
    Solo administradores pueden eliminar usuarios.
    
    - **user_id**: ID del usuario a eliminar
    
    Cuando se elimina un usuario doctor, también se eliminan:
    - Su registro en la tabla doctors
    - Sus citas asociadas
    
    Cuando se elimina un usuario paciente, se eliminan:
    - Sus citas asociadas
    """
    
    # Obtener el usuario a eliminar
    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    user_to_delete = result.scalar_one_or_none()
    
    if not user_to_delete:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    # No permitir eliminar al mismo usuario
    if user_to_delete.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes eliminar tu propia cuenta"
        )
    
    # No permitir eliminar otros admins (solo puede hacerlo el admin actual)
    if user_to_delete.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No se pueden eliminar cuentas de administrador"
        )
    
    try:
        # Si es doctor, eliminar el registro de doctor
        if user_to_delete.role == UserRole.DOCTOR:
            result = await db.execute(
                select(Doctor).where(Doctor.rut == user_to_delete.rut)
            )
            doctor = result.scalar_one_or_none()
            
            if doctor:
                # Eliminar todas las citas asociadas al doctor
                await db.execute(
                    delete(Appointment).where(Appointment.doctor_id == doctor.id)
                )
                
                # Eliminar el registro del doctor
                await db.delete(doctor)
        
        # Eliminar todas las citas del usuario (como paciente)
        await db.execute(
            delete(Appointment).where(Appointment.patient_id == user_id)
        )
        
        # Eliminar el usuario
        await db.delete(user_to_delete)
        await db.commit()
        
        return {
            "message": f"Usuario '{user_to_delete.name}' eliminado exitosamente"
        }
        
    except Exception as e:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al eliminar usuario: {str(e)}"
        )


@router.delete("/rut/{rut}", response_model=MessageResponse, status_code=status.HTTP_200_OK)
async def delete_user_by_rut(
    rut: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Eliminar un usuario por su RUT.
    
    Solo administradores pueden eliminar usuarios.
    
    - **rut**: RUT del usuario a eliminar (formato: XX.XXX.XXX-X)
    """
    
    # Obtener el usuario por RUT
    result = await db.execute(
        select(User).where(User.rut == rut)
    )
    user_to_delete = result.scalar_one_or_none()
    
    if not user_to_delete:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario con ese RUT no encontrado"
        )
    
    # No permitir eliminar al mismo usuario
    if user_to_delete.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes eliminar tu propia cuenta"
        )
    
    # No permitir eliminar otros admins
    if user_to_delete.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No se pueden eliminar cuentas de administrador"
        )
    
    try:
        # Si es doctor, eliminar el registro de doctor
        if user_to_delete.role == UserRole.DOCTOR:
            result = await db.execute(
                select(Doctor).where(Doctor.rut == rut)
            )
            doctor = result.scalar_one_or_none()
            
            if doctor:
                # Eliminar todas las citas asociadas al doctor
                await db.execute(
                    delete(Appointment).where(Appointment.doctor_id == doctor.id)
                )
                
                # Eliminar el registro del doctor
                await db.delete(doctor)
        
        # Eliminar todas las citas del usuario (como paciente)
        await db.execute(
            delete(Appointment).where(Appointment.patient_id == user_to_delete.id)
        )
        
        # Eliminar el usuario
        await db.delete(user_to_delete)
        await db.commit()
        
        return {
            "message": f"Usuario '{user_to_delete.name}' eliminado exitosamente"
        }
        
    except Exception as e:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al eliminar usuario: {str(e)}"
        )
