import mongoose from 'mongoose';

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isPositiveNumber(value) {
  const number = Number(value);
  return value !== '' && value !== null && Number.isFinite(number) && number > 0;
}

export function isPositiveInteger(value) {
  return isPositiveNumber(value) && Number.isInteger(Number(value));
}

export function isValidId(value) {
  return mongoose.isValidObjectId(value);
}

// Acepta fechas con formato YYYY-MM-DD (lo que envía un input type="date")
export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// Solo se aceptan direcciones web (http o https) para las imágenes
export function isValidImageUrl(value) {
  return typeof value === 'string' && value.length <= 500 && /^https?:\/\/\S+$/.test(value.trim());
}
