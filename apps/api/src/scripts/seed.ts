import bcrypt from 'bcryptjs';
import { getPool, initDatabase } from '../config/database';

async function seed() {
  console.log('Initializing database...');
  await initDatabase();

  const pool = getPool();

  console.log('Seeding users...');
  const passwordHash = await bcrypt.hash('password123', 12);
  const userId = crypto.randomUUID();

  // Insert demo user
  await pool.execute(
    `INSERT IGNORE INTO users (id, email, name, password_hash, roles) VALUES (?, ?, ?, ?, ?)`,
    [userId, 'admin@example.com', 'Admin User', passwordHash, JSON.stringify(['admin', 'user'])],
  );

  // Insert demo user settings
  await pool.execute(
    `INSERT IGNORE INTO user_settings (user_id, theme, notifications, language) VALUES (?, ?, ?, ?)`,
    [userId, 'light', true, 'en'],
  );

  console.log('Seed complete!');
  console.log('Demo credentials: admin@example.com / password123');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
