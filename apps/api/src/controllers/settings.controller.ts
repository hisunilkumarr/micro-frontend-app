import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { getUserSettings, updateUserSettings } from '../services/settings.service';

export async function getSettings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const settings = await getUserSettings(req.userId!);
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const settings = await updateUserSettings(req.userId!, req.body);
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
}
