import { Router, type IRouter } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getSettings, updateSettings } from '../controllers/settings.controller';

const router: IRouter = Router();

// All settings routes require authentication
router.use(authMiddleware);

router.get('/', getSettings);
router.put('/', updateSettings);

export { router as settingsRoutes };
