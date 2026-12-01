import { Router } from 'express';
import * as propertyController from '../controllers/propertyController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { validateProperty } from '../validators/propertyValidator.js';

const router = Router();

router.get('/', propertyController.getAll);
// /mine va antes de /:id; si no, Express tomaría "mine" como si fuera un id
router.get('/mine', authenticate, propertyController.getMine);
router.get('/:id', propertyController.getById);
router.post('/', authenticate, validate(validateProperty), propertyController.create);
router.put('/:id', authenticate, validate(validateProperty), propertyController.update);
router.delete('/:id', authenticate, propertyController.remove);

export default router;
