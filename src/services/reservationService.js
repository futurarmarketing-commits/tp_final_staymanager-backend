import * as reservationRepository from '../repositories/reservationRepository.js';
import * as propertyRepository from '../repositories/propertyRepository.js';
import { AppError } from '../utils/AppError.js';

function startOfToday() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return today;
}

function parseDates(data) {
  const checkIn = new Date(data.checkIn);
  const checkOut = new Date(data.checkOut);

  if (checkIn < startOfToday()) {
    throw new AppError('La fecha de entrada no puede ser anterior a hoy', 400);
  }

  return { checkIn, checkOut };
}

async function checkAvailability(property, checkIn, checkOut, guests, excludeReservationId) {
  if (guests > property.capacity) {
    throw new AppError(`Esta propiedad admite como máximo ${property.capacity} huéspedes`, 400);
  }

  const overlapping = await reservationRepository.findOverlapping(
    property._id,
    checkIn,
    checkOut,
    excludeReservationId
  );

  if (overlapping) {
    throw new AppError('La propiedad ya está reservada en esas fechas', 409);
  }
}

async function findReservationOrFail(id) {
  const reservation = await reservationRepository.findById(id);

  if (!reservation) {
    throw new AppError('Reserva no encontrada', 404);
  }

  return reservation;
}

// Solo quien hizo la reserva puede modificarla, cancelarla o eliminarla.
async function findOwnReservation(id, userId) {
  const reservation = await findReservationOrFail(id);

  if (reservation.user._id.toString() !== userId) {
    throw new AppError('No tenés permiso para modificar esta reserva', 403);
  }

  return reservation;
}

export function getMyReservations(userId) {
  return reservationRepository.findByUser(userId);
}

export async function getReservationsForMyProperties(userId) {
  const propertyIds = await propertyRepository.findIdsByOwner(userId);
  return reservationRepository.findByProperties(propertyIds);
}

// Puede verla quien la hizo o el dueño de la propiedad reservada.
export async function getReservationById(id, userId) {
  const reservation = await findReservationOrFail(id);

  const isGuest = reservation.user._id.toString() === userId;
  const isPropertyOwner = reservation.property.owner.toString() === userId;

  if (!isGuest && !isPropertyOwner) {
    throw new AppError('No tenés permiso para ver esta reserva', 403);
  }

  return reservation;
}

export async function createReservation(data, userId) {
  const property = await propertyRepository.findById(data.property);

  if (!property) {
    throw new AppError('Propiedad no encontrada', 404);
  }
  if (property.owner._id.toString() === userId) {
    throw new AppError('No podés reservar una propiedad propia', 400);
  }

  const { checkIn, checkOut } = parseDates(data);
  const guests = Number(data.guests);

  await checkAvailability(property, checkIn, checkOut, guests);

  const reservation = await reservationRepository.create({
    property: property._id,
    user: userId,
    checkIn,
    checkOut,
    guests,
  });

  return reservationRepository.findById(reservation._id);
}

export async function updateReservation(id, data, userId) {
  const reservation = await findOwnReservation(id, userId);

  if (reservation.status === 'cancelled') {
    throw new AppError('No se puede modificar una reserva cancelada', 400);
  }

  const { checkIn, checkOut } = parseDates(data);
  const guests = Number(data.guests);

  await checkAvailability(reservation.property, checkIn, checkOut, guests, reservation._id);
  await reservationRepository.updateById(id, { checkIn, checkOut, guests });

  return reservationRepository.findById(id);
}

export async function cancelReservation(id, userId) {
  const reservation = await findOwnReservation(id, userId);

  if (reservation.status === 'cancelled') {
    throw new AppError('La reserva ya está cancelada', 400);
  }

  await reservationRepository.updateById(id, { status: 'cancelled' });

  return reservationRepository.findById(id);
}

export async function deleteReservation(id, userId) {
  await findOwnReservation(id, userId);
  await reservationRepository.deleteById(id);
}
