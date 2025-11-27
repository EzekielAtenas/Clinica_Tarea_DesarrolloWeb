import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validador de RUT chileno
 * Verifica que el RUT tenga formato XX.XXX.XXX-X (con puntos y guión obligatorios)
 */
export function rutValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // No validar si está vacío
    }

    const rut = control.value.trim();

    // Verificar formato EXACTO: XX.XXX.XXX-X (con puntos y guión obligatorios)
    const rutRegex = /^\d{2}\.\d{3}\.\d{3}-[\dK]$/;
    
    if (!rutRegex.test(rut)) {
      return { invalidRutFormat: { value: rut } };
    }

    // Extraer partes del RUT
    const parts = rut.match(/^(\d{2})\.(\d{3})\.(\d{3})-([\dK])$/);
    if (!parts) {
      return { invalidRutFormat: { value: rut } };
    }

    const numbers = parts[1] + parts[2] + parts[3];
    const verifier = parts[4].toUpperCase();

    // Calcular dígito verificador
    const calculatedVerifier = calculateVerifier(numbers);

    if (verifier !== calculatedVerifier) {
      return { invalidRutVerifier: { value: rut, expected: calculatedVerifier } };
    }

    return null;
  };
}

/**
 * Calcula el dígito verificador de un RUT
 * Algoritmo: multiplicación cruzada con secuencia 2,3,4,5,6,7
 */
function calculateVerifier(numbers: string): string {
  let sum = 0;
  let multiplier = 2;

  // Recorrer el número de derecha a izquierda
  for (let i = numbers.length - 1; i >= 0; i--) {
    sum += parseInt(numbers[i]) * multiplier;
    multiplier++;
    if (multiplier > 7) {
      multiplier = 2;
    }
  }

  const remainder = sum % 11;
  const verifier = 11 - remainder;

  if (verifier === 11) {
    return '0';
  } else if (verifier === 10) {
    return 'K';
  } else {
    return verifier.toString();
  }
}

/**
 * Formatea un RUT al formato estándar chileno: XX.XXX.XXX-X
 */
export function formatRut(rut: string): string {
  if (!rut) return '';

  // Remover puntos y guiones
  let clean = rut.replace(/[.-]/g, '').toUpperCase();

  // Verificar que solo contenga números y K
  if (!/^\d+K?$/.test(clean)) {
    return rut;
  }

  // Extraer número y dígito verificador
  const number = clean.slice(0, -1);
  const verifier = clean.slice(-1);

  // Padding con ceros a la izquierda
  const paddedNumber = number.padStart(8, '0');

  // Formar el número en tres partes
  const part1 = paddedNumber.slice(0, 2);
  const part2 = paddedNumber.slice(2, 5);
  const part3 = paddedNumber.slice(5, 8);

  return `${part1}.${part2}.${part3}-${verifier}`;
}
