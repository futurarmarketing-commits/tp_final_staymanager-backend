import { isPositiveInteger, isValidDate, isValidId } from './helpers.js';

function validateDatesAndGuests(data) {
  const errors = [];

  if (!isValidDate(data.checkIn)) {
    errors.push('La fecha de entrada no es válida (formato AAAA-MM-DD)');
  }
  if (!isValidDate(data.checkOut)) {
    errors.push('La fecha de salida no es válida (formato AAAA-MM-DD)');
  }
  if (isValidDate(data.checkIn) && isValidDate(data.checkOut) && data.checkOut <= data.checkIn) {
    errors.push('La fecha de salida tiene que ser posterior a la de entrada');
  }
  if (!isPositiveInteger(data.guests)) {
    errors.push('La cantidad de huéspedes debe ser un número entero mayor a 0');
  }

  return errors;
}

export function validateReservationCreate(data) {
  const errors = validateDatesAndGuests(data);

  if (!isValidId(data.property)) {
    errors.push('La propiedad no es válida');
  }

  return errors;
}

export function validateReservationUpdate(data) {
  return validateDatesAndGuests(data);
}
