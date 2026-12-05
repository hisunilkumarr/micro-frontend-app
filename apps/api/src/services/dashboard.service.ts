import { getPool } from '../config/database';
import type { RowDataPacket } from 'mysql2';

interface CountRow extends RowDataPacket {
  count: number;
}

export async function getDashboardStats() {
  const pool = getPool();

  const [totalRows] = await pool.execute<CountRow[]>('SELECT COUNT(*) as count FROM users');
  const totalUsers = totalRows[0]?.count ?? 0;

  // For demo purposes, active users is a subset
  const activeUsers = Math.floor(totalUsers * 0.7);

  return {
    totalUsers,
    activeUsers,
    revenue: 48250,
    recentActivity: [
      { id: '1', description: 'New user registered', timestamp: new Date().toISOString(), type: 'info' as const },
      { id: '2', description: 'System update completed', timestamp: new Date(Date.now() - 3600000).toISOString(), type: 'info' as const },
      { id: '3', description: 'High memory usage detected', timestamp: new Date(Date.now() - 7200000).toISOString(), type: 'warning' as const },
    ],
  };
}
