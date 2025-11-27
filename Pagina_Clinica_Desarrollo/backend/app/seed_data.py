"""
Script para poblar la base de datos con datos iniciales
Ejecutar después de las migraciones: python -m app.seed_data
"""
import asyncio
from sqlalchemy import select

from app.database import AsyncSessionLocal
from app.models import User, Specialty, Doctor, Appointment, UserRole, AppointmentStatus
from app.auth import get_password_hash


async def seed_database():
    """
    Poblar la base de datos con datos iniciales de prueba
    """
    async with AsyncSessionLocal() as session:
        print("🌱 Iniciando seed de la base de datos...")
        
        # Verificar si ya existen datos
        result = await session.execute(select(User))
        existing_users = result.scalars().all()
        
        if existing_users:
            print("⚠️  La base de datos ya contiene usuarios. Saltando seed.")
            return
        
        # 1. Crear usuarios
        print("👥 Creando usuarios...")
        users = [
            User(
                name="Juan Pérez",
                rut="11.111.111-1",
                email="paciente@example.com",
                hashed_password=get_password_hash("paciente123"),
                role=UserRole.PATIENT
            ),
            User(
                name="Admin Sistema",
                rut="22.222.222-2",
                email="admin@example.com",
                hashed_password=get_password_hash("admin123"),
                role=UserRole.ADMIN
            ),
            User(
                name="María González",
                rut="33.333.333-3",
                email="maria@example.com",
                hashed_password=get_password_hash("maria123"),
                role=UserRole.PATIENT
            ),
            User(
                name="Dr. Carlos Ramírez",
                rut="44.444.444-4",
                email="carlos.ramirez@hospital.cl",
                hashed_password=get_password_hash("doctor123"),
                role=UserRole.DOCTOR
            ),
            User(
                name="Dra. Ana Martínez",
                rut="55.555.555-5",
                email="ana.martinez@hospital.cl",
                hashed_password=get_password_hash("doctor123"),
                role=UserRole.DOCTOR
            ),
        ]
        
        for user in users:
            session.add(user)
        
        await session.commit()
        print(f"✅ {len(users)} usuarios creados")
        
        # 2. Crear especialidades
        print("🏥 Creando especialidades...")
        specialties = [
            Specialty(
                name="Medicina General",
                description="Atención médica general y preventiva"
            ),
            Specialty(
                name="Pediatría",
                description="Especialidad médica que estudia al niño y sus enfermedades"
            ),
            Specialty(
                name="Cardiología",
                description="Especialidad médica que se ocupa de las afecciones del corazón"
            ),
            Specialty(
                name="Dermatología",
                description="Especialidad médica que se ocupa de enfermedades de la piel"
            ),
            Specialty(
                name="Traumatología",
                description="Especialidad médica que se dedica al estudio de lesiones del aparato locomotor"
            ),
        ]
        
        for specialty in specialties:
            session.add(specialty)
        
        await session.commit()
        
        # Refrescar para obtener los IDs
        for specialty in specialties:
            await session.refresh(specialty)
        
        print(f"✅ {len(specialties)} especialidades creadas")
        
        # 3. Crear doctores
        print("👨‍⚕️ Creando doctores...")
        doctors = [
            Doctor(
                name="Dr. Carlos Ramírez",
                rut="44.444.444-4",
                specialty_id=specialties[0].id,  # Medicina General
                email="carlos.ramirez@hospital.cl",
                phone="+56912345678"
            ),
            Doctor(
                name="Dra. Ana Martínez",
                rut="55.555.555-5",
                specialty_id=specialties[1].id,  # Pediatría
                email="ana.martinez@hospital.cl",
                phone="+56987654321"
            ),
            Doctor(
                name="Dr. Roberto Silva",
                rut="66.666.666-6",
                specialty_id=specialties[2].id,  # Cardiología
                email="roberto.silva@hospital.cl",
                phone="+56911111111"
            ),
            Doctor(
                name="Dra. Patricia Lagos",
                rut="77.777.777-7",
                specialty_id=specialties[3].id,  # Dermatología
                email="patricia.lagos@hospital.cl",
                phone="+56922222222"
            ),
            Doctor(
                name="Dr. Fernando Muñoz",
                rut="88.888.888-8",
                specialty_id=specialties[4].id,  # Traumatología
                email="fernando.munoz@hospital.cl",
                phone="+56933333333"
            ),
        ]
        
        for doctor in doctors:
            session.add(doctor)
        
        await session.commit()
        
        # Refrescar para obtener los IDs
        for doctor in doctors:
            await session.refresh(doctor)
        
        print(f"✅ {len(doctors)} doctores creados")
        
        # 4. Crear citas de ejemplo
        print("📅 Creando citas de ejemplo...")
        appointments = [
            Appointment(
                patient_id=users[0].id,  # Juan Pérez
                doctor_id=doctors[0].id,  # Dr. Carlos Ramírez
                date="2025-12-01",
                time="09:00",
                status=AppointmentStatus.CONFIRMED,
                notes="Consulta de control general"
            ),
            Appointment(
                patient_id=users[0].id,  # Juan Pérez
                doctor_id=doctors[2].id,  # Dr. Roberto Silva
                date="2025-12-05",
                time="14:30",
                status=AppointmentStatus.PENDING,
                notes="Chequeo cardiológico preventivo"
            ),
        ]
        
        for appointment in appointments:
            session.add(appointment)
        
        await session.commit()
        print(f"✅ {len(appointments)} citas creadas")
        
        print("\n✨ ¡Seed completado exitosamente!")
        print("\n📝 Credenciales de prueba:")
        print("   Paciente:")
        print("   - RUT: 11.111.111-1")
        print("   - Contraseña: paciente123")
        print("\n   Administrador:")
        print("   - RUT: 22.222.222-2")
        print("   - Contraseña: admin123")
        print("\n   Doctor 1:")
        print("   - RUT: 44.444.444-4")
        print("   - Contraseña: doctor123")
        print("\n   Doctor 2:")
        print("   - RUT: 55.555.555-5")
        print("   - Contraseña: doctor123")


if __name__ == "__main__":
    asyncio.run(seed_database())
