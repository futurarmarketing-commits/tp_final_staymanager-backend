import * as reservationService from '../services/reservationService.js';

export async function getMine(req, res) {
  const reservations = await reservationService.getMyReservations(req.userId);
  res.json(reservations);
}

export async function getForMyProperties(req, res) {
  const reservations = await reservationService.getReservationsForMyProperties(req.userId);
  res.json(reservations);
}

export async function getById(req, res) {
  const reservation = await reservationService.getReservationById(req.params.id, req.userId);
  res.json(reservation);
}

export async function create(req, res) {
  const reservation = await reservationService.createReservation(req.body, req.userId);
  res.status(201).json(reservation);
}

export async function update(req, res) {
  const reservation = await reservationService.updateReservation(req.params.id, req.body, req.userId);
  res.json(reservation);
}

export async function cancel(req, res) {
  const reservation = await reservationService.cancelReservation(req.params.id, req.userId);
  res.json(reservation);
}

export async function remove(req, res) {
  await reservationService.deleteReservation(req.params.id, req.userId);
  res.json({ message: 'Reserva eliminada' });
}
