import { Reservation } from '../models/Reservation.js';

function withRelations(query) {
  return query
    .populate('property', 'title address pricePerNight capacity owner imageUrl')
    .populate('user', 'name');
}

export function findById(id) {
  return withRelations(Reservation.findById(id));
}

export function findByUser(userId) {
  return withRelations(Reservation.find({ user: userId }).sort({ checkIn: 1 }));
}

export function findByProperties(propertyIds) {
  return withRelations(Reservation.find({ property: { $in: propertyIds } }).sort({ checkIn: 1 }));
}

// Dos estadías se superponen si una empieza antes de que termine la otra y viceversa.
// Las reservas canceladas no ocupan fechas.
export function findOverlapping(propertyId, checkIn, checkOut, excludeReservationId) {
  const filter = {
    property: propertyId,
    status: 'confirmed',
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  };

  if (excludeReservationId) {
    filter._id = { $ne: excludeReservationId };
  }

  return Reservation.findOne(filter);
}

export function create(data) {
  return Reservation.create(data);
}

export function updateById(id, data) {
  return Reservation.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true });
}

export function deleteById(id) {
  return Reservation.findByIdAndDelete(id);
}

export function deleteByProperty(propertyId) {
  return Reservation.deleteMany({ property: propertyId });
}
