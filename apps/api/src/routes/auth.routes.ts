import { Router, type IRouter } from 'express';
import { login, register } from '../controllers/auth.controller';

const router: IRouter = Router();

router.post('/login', login);
router.post('/register', register);

export { router as authRoutes };
