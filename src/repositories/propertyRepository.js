import { Property } from '../models/Property.js';

// Del dueño solo se trae el nombre, para no exponer su email ni otros datos.
function withRelations(query) {
  return query.populate('category', 'name').populate('owner', 'name');
}

export function findAll() {
  return withRelations(Property.find().sort({ createdAt: -1 }));
}

export function findById(id) {
  return withRelations(Property.findById(id));
}

export function findByOwner(ownerId) {
  return withRelations(Property.find({ owner: ownerId }).sort({ createdAt: -1 }));
}

export function findByCategory(categoryId) {
  return withRelations(Property.find({ category: categoryId }).sort({ createdAt: -1 }));
}

export function countByCategory(categoryId) {
  return Property.countDocuments({ category: categoryId });
}

export function findIdsByOwner(ownerId) {
  return Property.find({ owner: ownerId }).distinct('_id');
}

export function create(data) {
  return Property.create(data);
}

export function updateById(id, data) {
  return Property.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true });
}

export function deleteById(id) {
  return Property.findByIdAndDelete(id);
}
