import { isNonEmptyString } from './helpers.js';

export function validateCategory(data) {
  const errors = [];

  if (!isNonEmptyString(data.name) || data.name.trim().length < 2 || data.name.trim().length > 50) {
    errors.push('El nombre debe tener entre 2 y 50 caracteres');
  }
  if (data.description !== undefined && typeof data.description !== 'string') {
    errors.push('La descripción debe ser un texto');
  } else if (data.description && data.description.length > 300) {
    errors.push('La descripción puede tener como máximo 300 caracteres');
  }

  return errors;
}
