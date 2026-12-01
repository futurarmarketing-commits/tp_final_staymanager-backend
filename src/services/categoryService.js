import * as categoryRepository from '../repositories/categoryRepository.js';
import * as propertyRepository from '../repositories/propertyRepository.js';
import { AppError } from '../utils/AppError.js';

function buildCategoryData({ name, description }) {
  return {
    name: name.trim(),
    description: description ? description.trim() : '',
  };
}

async function findCategoryOrFail(id) {
  const category = await categoryRepository.findById(id);

  if (!category) {
    throw new AppError('Categoría no encontrada', 404);
  }

  return category;
}

export function getAllCategories() {
  return categoryRepository.findAll();
}

// El detalle incluye las propiedades de la categoría, así se ve la relación entre ambas.
export async function getCategoryById(id) {
  const category = await findCategoryOrFail(id);
  const properties = await propertyRepository.findByCategory(id);

  return { ...category.toObject(), properties };
}

export async function createCategory(data) {
  const categoryData = buildCategoryData(data);
  const existingCategory = await categoryRepository.findByName(categoryData.name);

  if (existingCategory) {
    throw new AppError('Ya existe una categoría con ese nombre', 409);
  }

  return categoryRepository.create(categoryData);
}

export async function updateCategory(id, data) {
  await findCategoryOrFail(id);

  const categoryData = buildCategoryData(data);
  const existingCategory = await categoryRepository.findByName(categoryData.name);

  if (existingCategory && existingCategory._id.toString() !== id) {
    throw new AppError('Ya existe una categoría con ese nombre', 409);
  }

  return categoryRepository.updateById(id, categoryData);
}

export async function deleteCategory(id) {
  await findCategoryOrFail(id);

  const propertiesCount = await propertyRepository.countByCategory(id);

  if (propertiesCount > 0) {
    throw new AppError('No se puede eliminar una categoría que tiene propiedades asociadas', 409);
  }

  await categoryRepository.deleteById(id);
}
