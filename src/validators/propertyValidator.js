import {
  isNonEmptyString,
  isPositiveNumber,
  isPositiveInteger,
  isValidId,
  isValidImageUrl,
} from './helpers.js';

export function validateProperty(data) {
  const errors = [];

  if (!isNonEmptyString(data.title) || data.title.trim().length < 3 || data.title.trim().length > 100) {
    errors.push('El título debe tener entre 3 y 100 caracteres');
  }
  if (!isNonEmptyString(data.description) || data.description.length > 1000) {
    errors.push('La descripción es obligatoria y puede tener como máximo 1000 caracteres');
  }
  if (!isNonEmptyString(data.address)) {
    errors.push('La dirección es obligatoria');
  }
  if (!isPositiveNumber(data.pricePerNight)) {
    errors.push('El precio por noche debe ser un número mayor a 0');
  }
  if (!isPositiveInteger(data.capacity)) {
    errors.push('La capacidad debe ser un número entero mayor a 0');
  }
  if (!isValidId(data.category)) {
    errors.push('Tenés que seleccionar una categoría válida');
  }
  // La foto es opcional, pero si se envía tiene que ser una URL válida
  if (data.imageUrl && !isValidImageUrl(data.imageUrl)) {
    errors.push('La URL de la imagen tiene que empezar con http:// o https://');
  }

  return errors;
}
