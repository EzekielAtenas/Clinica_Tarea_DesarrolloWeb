#!/usr/bin/env node

/**
 * Script de Verificación de Configuración
 * 
 * Verifica que todas las dependencias y configuraciones estén correctas
 * antes de ejecutar la aplicación móvil.
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 VERIFICANDO CONFIGURACIÓN DEL PROYECTO MÓVIL\n');
console.log('='.repeat(60));

let errorsFound = 0;
let warningsFound = 0;

// ============================================
// 1. VERIFICAR ARCHIVOS ESENCIALES
// ============================================

console.log('\n📁 Verificando archivos esenciales...\n');

const requiredFiles = [
  'package.json',
  'app.json',
  'app.config.js',
  'tsconfig.json',
  'babel.config.js',
  'eas.json',
  '.env.example',
];

requiredFiles.forEach(file => {
  const exists = fs.existsSync(path.join(__dirname, file));
  if (exists) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - NO ENCONTRADO`);
    errorsFound++;
  }
});

// ============================================
// 2. VERIFICAR ARCHIVO .env
// ============================================

console.log('\n🔑 Verificando archivo .env...\n');

const envExists = fs.existsSync(path.join(__dirname, '.env'));

if (!envExists) {
  console.log('❌ Archivo .env NO encontrado');
  console.log('⚠️  Debes copiar .env.example a .env y completar con tus credenciales');
  console.log('   Comando: cp .env.example .env\n');
  errorsFound++;
} else {
  console.log('✅ Archivo .env encontrado');
  
  // Verificar variables de entorno
  const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8');
  
  const requiredEnvVars = [
    'API_URL',
    'FIREBASE_API_KEY',
    'FIREBASE_AUTH_DOMAIN',
    'FIREBASE_PROJECT_ID',
    'FIREBASE_STORAGE_BUCKET',
    'FIREBASE_MESSAGING_SENDER_ID',
    'FIREBASE_APP_ID',
    'GOOGLE_WEB_CLIENT_ID',
  ];
  
  console.log('\n   Verificando variables de entorno:\n');
  
  requiredEnvVars.forEach(varName => {
    const regex = new RegExp(`${varName}=(.+)`);
    const match = envContent.match(regex);
    
    if (!match) {
      console.log(`   ❌ ${varName} - NO CONFIGURADA`);
      errorsFound++;
    } else if (match[1].trim() === '' || match[1].includes('...')) {
      console.log(`   ⚠️  ${varName} - PARECE VACÍA O PLACEHOLDER`);
      warningsFound++;
    } else {
      console.log(`   ✅ ${varName}`);
    }
  });
}

// ============================================
// 3. VERIFICAR NODE_MODULES
// ============================================

console.log('\n📦 Verificando dependencias...\n');

const nodeModulesExists = fs.existsSync(path.join(__dirname, 'node_modules'));

if (!nodeModulesExists) {
  console.log('❌ node_modules NO encontrado');
  console.log('⚠️  Debes instalar las dependencias');
  console.log('   Comando: npm install\n');
  errorsFound++;
} else {
  console.log('✅ node_modules encontrado');
  
  // Verificar algunas dependencias críticas
  const criticalDeps = [
    'expo',
    'expo-router',
    'firebase',
    'axios',
    'react-native',
  ];
  
  console.log('\n   Verificando dependencias críticas:\n');
  
  criticalDeps.forEach(dep => {
    const depPath = path.join(__dirname, 'node_modules', dep);
    if (fs.existsSync(depPath)) {
      console.log(`   ✅ ${dep}`);
    } else {
      console.log(`   ❌ ${dep} - NO INSTALADO`);
      errorsFound++;
    }
  });
}

// ============================================
// 4. VERIFICAR ESTRUCTURA DE CARPETAS
// ============================================

console.log('\n📂 Verificando estructura de carpetas...\n');

const requiredDirs = [
  'app',
  'app/(tabs)',
  'app/appointment',
  'src',
  'src/components',
  'src/config',
  'src/contexts',
  'src/services',
  'src/types',
];

requiredDirs.forEach(dir => {
  const exists = fs.existsSync(path.join(__dirname, dir));
  if (exists) {
    console.log(`✅ ${dir}/`);
  } else {
    console.log(`❌ ${dir}/ - NO ENCONTRADO`);
    errorsFound++;
  }
});

// ============================================
// 5. VERIFICAR GOOGLE-SERVICES.JSON (OPCIONAL)
// ============================================

console.log('\n🤖 Verificando configuración Android (opcional para APK)...\n');

const googleServicesExists = fs.existsSync(path.join(__dirname, 'google-services.json'));

if (!googleServicesExists) {
  console.log('⚠️  google-services.json NO encontrado');
  console.log('   Este archivo es necesario solo si vas a compilar APK');
  console.log('   Para desarrollo local, no es necesario\n');
  warningsFound++;
} else {
  console.log('✅ google-services.json encontrado');
}

// ============================================
// 6. VERIFICAR ASSETS (OPCIONAL)
// ============================================

console.log('\n🎨 Verificando assets (opcionales)...\n');

const assetsDir = path.join(__dirname, 'assets');
const assetsDirExists = fs.existsSync(assetsDir);

if (!assetsDirExists) {
  console.log('⚠️  Carpeta assets/ NO encontrada');
  console.log('   Los assets son opcionales para desarrollo');
  console.log('   Necesarios para compilar APK\n');
  warningsFound++;
} else {
  const requiredAssets = ['icon.png', 'splash.png', 'adaptive-icon.png', 'favicon.png'];
  
  requiredAssets.forEach(asset => {
    const exists = fs.existsSync(path.join(assetsDir, asset));
    if (exists) {
      console.log(`✅ assets/${asset}`);
    } else {
      console.log(`⚠️  assets/${asset} - NO ENCONTRADO (opcional)`);
      warningsFound++;
    }
  });
}

// ============================================
// RESUMEN FINAL
// ============================================

console.log('\n' + '='.repeat(60));
console.log('\n📊 RESUMEN DE VERIFICACIÓN\n');

if (errorsFound === 0 && warningsFound === 0) {
  console.log('🎉 ¡TODO PERFECTO! La configuración está completa.');
  console.log('\n✅ Puedes ejecutar:');
  console.log('   npm start\n');
  process.exit(0);
} else {
  if (errorsFound > 0) {
    console.log(`❌ ${errorsFound} error(es) encontrado(s)`);
    console.log('   Debes corregir estos errores antes de continuar\n');
  }
  
  if (warningsFound > 0) {
    console.log(`⚠️  ${warningsFound} advertencia(s) encontrada(s)`);
    console.log('   Estas advertencias no bloquean el desarrollo\n');
  }
  
  console.log('📚 Consulta la documentación:');
  console.log('   • QUICK_START.md - Guía rápida de instalación');
  console.log('   • FIREBASE_SETUP.md - Configuración de Firebase');
  console.log('   • README.md - Documentación completa\n');
  
  if (errorsFound > 0) {
    process.exit(1);
  } else {
    console.log('⚠️  Puedes continuar con desarrollo, pero algunos features no funcionarán');
    console.log('   hasta que completes la configuración\n');
    process.exit(0);
  }
}
