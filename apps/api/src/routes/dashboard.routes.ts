import { Router, type IRouter } from 'express';
import { getStats } from '../controllers/dashboard.controller';

const router: IRouter = Router();

router.get('/stats', getStats);

export { router as dashboardRoutes };
