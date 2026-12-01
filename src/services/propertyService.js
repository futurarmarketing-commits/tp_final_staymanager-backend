import * as propertyRepository from '../repositories/propertyRepository.js';
import * as categoryRepository from '../repositories/categoryRepository.js';
import * as reservationRepository from '../repositories/reservationRepository.js';
import { AppError } from '../utils/AppError.js';

// Se arman los datos campo por campo para que no se pueda enviar, por ejemplo, otro owner.
function buildPropertyData(data) {
  return {
    title: data.title.trim(),
    description: data.description.trim(),
    address: data.address.trim(),
    pricePerNight: Number(data.pricePerNight),
    capacity: Number(data.capacity),
    category: data.category,
    imageUrl: data.imageUrl ? data.imageUrl.trim() : '',
  };
}

async function ensureCategoryExists(categoryId) {
  const category = await categoryRepository.findById(categoryId);

  if (!category) {
    throw new AppError('La categoría seleccionada no existe', 400);
  }
}

async function findPropertyOrFail(id) {
  const property = await propertyRepository.findById(id);

  if (!property) {
    throw new AppError('Propiedad no encontrada', 404);
  }

  return property;
}

// Autorización: además de estar logueado, el usuario tiene que ser el dueño.
async function findOwnedProperty(id, userId) {
  const property = await findPropertyOrFail(id);

  if (property.owner._id.toString() !== userId) {
    throw new AppError('No tenés permiso para modificar esta propiedad', 403);
  }

  return property;
}

export function getAllProperties() {
  return propertyRepository.findAll();
}

export function getPropertyById(id) {
  return findPropertyOrFail(id);
}

export function getMyProperties(userId) {
  return propertyRepository.findByOwner(userId);
}

export async function createProperty(data, userId) {
  await ensureCategoryExists(data.category);

  const property = await propertyRepository.create({ ...buildPropertyData(data), owner: userId });

  return propertyRepository.findById(property._id);
}

export async function updateProperty(id, data, userId) {
  await findOwnedProperty(id, userId);
  await ensureCategoryExists(data.category);

  await propertyRepository.updateById(id, buildPropertyData(data));

  return propertyRepository.findById(id);
}

// Al eliminar una propiedad también se eliminan sus reservas, para no dejar reservas huérfanas.
export async function deleteProperty(id, userId) {
  await findOwnedProperty(id, userId);

  await reservationRepository.deleteByProperty(id);
  await propertyRepository.deleteById(id);
}
