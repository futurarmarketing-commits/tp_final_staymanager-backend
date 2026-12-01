import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { validateRegister, validateLogin } from '../validators/authValidator.js';

const router = Router();

router.post('/register', validate(validateRegister), authController.register);
router.get('/verify/:token', authController.verifyEmail);
router.post('/login', validate(validateLogin), authController.login);
router.get('/me', authenticate, authController.getProfile);

export default router;
