"""
Router de autenticación - Login y Registro
"""
from datetime import timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import (
    authenticate_user,
    create_access_token,
    get_password_hash,
    get_current_user,
    get_current_admin_user
)
from app.core.config import settings
from app.database import get_db
from app.models import User
from app.schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    Token,
    MessageResponse
)


router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Registrar un nuevo usuario en el sistema.
    
    - **name**: Nombre completo del usuario
    - **rut**: RUT chileno con formato XX.XXX.XXX-X
    - **email**: Email válido
    - **password**: Contraseña (mínimo 6 caracteres)
    - **role**: Rol del usuario (patient o admin)
    """
    # Verificar si el RUT ya existe
    result = await db.execute(
        select(User).where(User.rut == user_data.rut)
    )
    existing_user = result.scalar_one_or_none()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El RUT ya está registrado en el sistema"
        )
    
    # Verificar si el email ya existe
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )
    existing_email = result.scalar_one_or_none()
    
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El email ya está registrado en el sistema"
        )
    
    # Crear nuevo usuario con contraseña hasheada
    new_user = User(
        name=user_data.name,
        rut=user_data.rut,
        email=user_data.email,
        hashed_password=get_password_hash(user_data.password),
        role=user_data.role
    )
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    return new_user


@router.post("/login", response_model=Token)
async def login(
    credentials: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    """
    Iniciar sesión y obtener un token JWT.
    
    - **rut**: RUT del usuario
    - **password**: Contraseña
    
    Returns:
        Token JWT para autenticación en endpoints protegidos
    """
    # Autenticar usuario
    user = await authenticate_user(db, credentials.rut, credentials.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="RUT o contraseña incorrectos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Crear token JWT
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "rut": user.rut, "role": user.role.value},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """
    Obtener información del usuario autenticado actual.
    
    Requiere token JWT en el header:
    Authorization: Bearer <token>
    """
    return current_user


@router.get("/check-rut/{rut}", response_model=dict)
async def check_rut_exists(
    rut: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Verificar si un RUT ya está registrado en el sistema.
    Acepta RUT con o sin puntos y guiones.
    
    Ejemplo: 
    - /check-rut/12.345.678-9
    - /check-rut/12345678-9
    - /check-rut/123456789
    """
    # Normalizar RUT (remover puntos y guiones)
    rut_clean = rut.replace(".", "").replace("-", "").upper()
    
    # Buscar en la base de datos
    result = await db.execute(
        select(User).where(User.rut.ilike(f"%{rut_clean}%"))
    )
    user = result.scalar_one_or_none()
    
    return {"exists": user is not None}


@router.post("/logout", response_model=MessageResponse)
async def logout(current_user: User = Depends(get_current_user)):
    """
    Cerrar sesión (endpoint informativo).
    
    En JWT el cierre de sesión se maneja en el cliente eliminando el token.
    Este endpoint solo valida que el token sea válido.
    """
    return {
        "message": "Sesión cerrada exitosamente",
        "detail": f"Usuario {current_user.name} desconectado"
    }


@router.get("/users/all", response_model=List[UserResponse])
async def get_all_users(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """
    Obtener lista de todos los usuarios activos.
    
    Solo administradores pueden acceder a esta información.
    """
    result = await db.execute(
        select(User).where(User.is_active == True).offset(skip).limit(limit)
    )
    users = result.scalars().all()
    return users
