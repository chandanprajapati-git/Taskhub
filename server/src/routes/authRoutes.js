import { Router } from 'express';
import { currentUser, login, register } from '../controllers/authController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateBody, validateLogin, validateRegistration } from '../utils/requestValidation.js';

const router = Router();

router.post('/register', validateBody(validateRegistration), register);
router.post('/login', validateBody(validateLogin), login);
router.get('/me', authenticate, currentUser);

export default router;
