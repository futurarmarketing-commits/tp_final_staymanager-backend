import { Router } from 'express';
import * as reservationController from '../controllers/reservationController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import {
  validateReservationCreate,
  validateReservationUpdate,
} from '../validators/reservationValidator.js';

const router = Router();

// Todas las rutas de reservas requieren sesión iniciada
router.use(authenticate);

router.get('/mine', reservationController.getMine);
router.get('/my-properties', reservationController.getForMyProperties);
router.get('/:id', reservationController.getById);
router.post('/', validate(validateReservationCreate), reservationController.create);
router.put('/:id', validate(validateReservationUpdate), reservationController.update);
router.patch('/:id/cancel', reservationController.cancel);
router.delete('/:id', reservationController.remove);

export default router;
