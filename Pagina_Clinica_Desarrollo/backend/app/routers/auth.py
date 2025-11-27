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
    MessageResponse,
    FirebaseLoginRequest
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
    
    - **rut**: RUT del usuario (opcional si se proporciona email)
    - **email**: Email del usuario (opcional si se proporciona RUT)
    - **password**: Contraseña
    
    Returns:
        Token JWT para autenticación en endpoints protegidos
    """
    # Buscar usuario por RUT o email
    if credentials.rut:
        result = await db.execute(
            select(User).where(User.rut == credentials.rut)
        )
        user = result.scalar_one_or_none()
    elif credentials.email:
        result = await db.execute(
            select(User).where(User.email == credentials.email)
        )
        user = result.scalar_one_or_none()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debe proporcionar RUT o email"
        )
    
    # Verificar usuario y contraseña
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales incorrectas",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verificar contraseña usando la función authenticate_user
    authenticated_user = await authenticate_user(db, user.rut, credentials.password)
    if not authenticated_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales incorrectas",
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


@router.post("/firebase-login", response_model=Token)
async def firebase_login(
    firebase_data: FirebaseLoginRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Autenticación con Firebase ID Token.
    
    Este endpoint recibe un Firebase ID Token (ya validado por Firebase),
    extrae el email, y:
    1. Si el usuario existe, retorna un JWT del backend
    2. Si no existe, crea un nuevo usuario y retorna JWT
    
    **Flujo de autenticación móvil:**
    1. App móvil → Google Sign-In → Firebase ID Token
    2. App móvil → Backend (este endpoint) con Firebase ID Token
    3. Backend valida token, busca/crea usuario, retorna JWT
    4. App móvil usa JWT para todas las peticiones posteriores
    
    **Nota:** En producción, deberías verificar el Firebase ID Token 
    usando Firebase Admin SDK. Por simplicidad, asumimos que el token
    ya fue validado en el cliente.
    """
    # Buscar usuario por email
    result = await db.execute(
        select(User).where(User.email == firebase_data.email)
    )
    user = result.scalar_one_or_none()
    
    # Si el usuario no existe, crearlo automáticamente
    if not user:
        # Generar un RUT temporal basado en el email
        # En producción, deberías pedirle al usuario su RUT real
        temp_rut = f"99999999-{abs(hash(firebase_data.email)) % 10}"
        
        # Crear nuevo usuario
        user = User(
            name=firebase_data.name,
            rut=temp_rut,
            email=firebase_data.email,
            hashed_password=get_password_hash("firebase_user"),  # Password dummy
            role=UserRole.PATIENT  # Por defecto es paciente
        )
        
        db.add(user)
        await db.commit()
        await db.refresh(user)
        
        print(f"✅ New user created from Firebase: {user.email}")
    else:
        print(f"✅ Existing user logged in: {user.email}")
    
    # Verificar que el usuario esté activo
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario inactivo. Contacta al administrador"
        )
    
    # Crear token JWT del backend
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "rut": user.rut, "role": user.role.value},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}
