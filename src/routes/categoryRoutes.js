import { Router } from 'express';
import * as categoryController from '../controllers/categoryController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { validateCategory } from '../validators/categoryValidator.js';

const router = Router();

router.get('/', categoryController.getAll);
router.get('/:id', categoryController.getById);
router.post('/', authenticate, validate(validateCategory), categoryController.create);
router.put('/:id', authenticate, validate(validateCategory), categoryController.update);
router.delete('/:id', authenticate, categoryController.remove);

export default router;
