import { isNonEmptyString, isValidEmail } from './helpers.js';

export function validateRegister(data) {
  const errors = [];

  if (!isNonEmptyString(data.name) || data.name.trim().length < 2) {
    errors.push('El nombre debe tener al menos 2 caracteres');
  }
  if (!isValidEmail(data.email)) {
    errors.push('El email no es válido');
  }
  if (typeof data.password !== 'string' || data.password.length < 6) {
    errors.push('La contraseña debe tener al menos 6 caracteres');
  }

  return errors;
}

export function validateLogin(data) {
  const errors = [];

  if (!isValidEmail(data.email)) {
    errors.push('El email no es válido');
  }
  if (!isNonEmptyString(data.password)) {
    errors.push('La contraseña es obligatoria');
  }

  return errors;
}
