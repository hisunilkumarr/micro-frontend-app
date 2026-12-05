import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getPool } from '../config/database';
import { config } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import type { RowDataPacket } from 'mysql2';

interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  roles: string;
}

function generateId(): string {
  return crypto.randomUUID();
}

function generateToken(user: { id: string; email: string; roles: string[] }): string {
  return jwt.sign(
    { sub: user.id, email: user.email, roles: user.roles },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn as jwt.SignOptions['expiresIn'] },
  );
}

export async function loginUser(email: string, password: string) {
  const pool = getPool();
  const [rows] = await pool.execute<UserRow[]>(
    'SELECT id, email, name, password_hash, roles FROM users WHERE email = ?',
    [email],
  );

  const user = rows[0];
  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isValidPassword = await bcrypt.compare(password, user.password_hash);
  if (!isValidPassword) {
    throw new AppError(401, 'Invalid email or password');
  }

  const roles = typeof user.roles === 'string' ? JSON.parse(user.roles) : user.roles;
  const token = generateToken({ id: user.id, email: user.email, roles });

  return {
    user: { id: user.id, email: user.email, name: user.name, roles },
    token,
    expiresIn: 86400, // 24h in seconds
  };
}

export async function registerUser(email: string, password: string, name: string) {
  const pool = getPool();

  // Check if user exists
  const [existing] = await pool.execute<UserRow[]>(
    'SELECT id FROM users WHERE email = ?',
    [email],
  );

  if (existing.length > 0) {
    throw new AppError(409, 'Email already registered');
  }

  const id = generateId();
  const passwordHash = await bcrypt.hash(password, 12);
  const roles = JSON.stringify(['user']);

  await pool.execute(
    'INSERT INTO users (id, email, name, password_hash, roles) VALUES (?, ?, ?, ?, ?)',
    [id, email, name, passwordHash, roles],
  );

  // Create default settings
  await pool.execute(
    'INSERT INTO user_settings (user_id) VALUES (?)',
    [id],
  );

  const token = generateToken({ id, email, roles: ['user'] });

  return {
    user: { id, email, name, roles: ['user'] },
    token,
    expiresIn: 86400,
  };
}
