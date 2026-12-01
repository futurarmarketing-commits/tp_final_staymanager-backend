import * as propertyService from '../services/propertyService.js';

export async function getAll(req, res) {
  const properties = await propertyService.getAllProperties();
  res.json(properties);
}

export async function getMine(req, res) {
  const properties = await propertyService.getMyProperties(req.userId);
  res.json(properties);
}

export async function getById(req, res) {
  const property = await propertyService.getPropertyById(req.params.id);
  res.json(property);
}

export async function create(req, res) {
  const property = await propertyService.createProperty(req.body, req.userId);
  res.status(201).json(property);
}

export async function update(req, res) {
  const property = await propertyService.updateProperty(req.params.id, req.body, req.userId);
  res.json(property);
}

export async function remove(req, res) {
  await propertyService.deleteProperty(req.params.id, req.userId);
  res.json({ message: 'Propiedad eliminada' });
}
