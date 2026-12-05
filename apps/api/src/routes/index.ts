import { Router, type IRouter } from 'express';
import { authRoutes } from './auth.routes';
import { dashboardRoutes } from './dashboard.routes';
import { settingsRoutes } from './settings.routes';

const router: IRouter = Router();

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/settings', settingsRoutes);

export { router };
