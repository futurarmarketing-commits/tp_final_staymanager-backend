import { Category } from '../models/Category.js';

export function findAll() {
  return Category.find().sort({ name: 1 });
}

export function findById(id) {
  return Category.findById(id);
}

export function findByName(name) {
  return Category.findOne({ name });
}

export function create(data) {
  return Category.create(data);
}

export function updateById(id, data) {
  return Category.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true });
}

export function deleteById(id) {
  return Category.findByIdAndDelete(id);
}
