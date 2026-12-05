import { getPool } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import type { RowDataPacket } from 'mysql2';

interface SettingsRow extends RowDataPacket {
  theme: string;
  notifications: boolean;
  language: string;
}

export async function getUserSettings(userId: string) {
  const pool = getPool();
  const [rows] = await pool.execute<SettingsRow[]>(
    'SELECT theme, notifications, language FROM user_settings WHERE user_id = ?',
    [userId],
  );

  if (rows.length === 0) {
    // Create default settings
    await pool.execute('INSERT INTO user_settings (user_id) VALUES (?)', [userId]);
    return { theme: 'light', notifications: true, language: 'en' };
  }

  return rows[0];
}

export async function updateUserSettings(
  userId: string,
  settings: { theme?: string; notifications?: boolean; language?: string },
) {
  const pool = getPool();

  const [existing] = await pool.execute<SettingsRow[]>(
    'SELECT user_id FROM user_settings WHERE user_id = ?',
    [userId],
  );

  if (existing.length === 0) {
    throw new AppError(404, 'Settings not found');
  }

  const fields: string[] = [];
  const values: (string | boolean | number)[] = [];

  if (settings.theme !== undefined) {
    fields.push('theme = ?');
    values.push(settings.theme);
  }
  if (settings.notifications !== undefined) {
    fields.push('notifications = ?');
    values.push(settings.notifications);
  }
  if (settings.language !== undefined) {
    fields.push('language = ?');
    values.push(settings.language);
  }

  if (fields.length === 0) return getUserSettings(userId);

  values.push(userId);
  await pool.execute(
    `UPDATE user_settings SET ${fields.join(', ')} WHERE user_id = ?`,
    values,
  );

  return getUserSettings(userId);
}
