import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Necesitás iniciar sesión para realizar esta acción', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'La sesión expiró, iniciá sesión nuevamente'
        : 'Token inválido';
    throw new AppError(message, 401);
  }
}
