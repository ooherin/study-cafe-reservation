import type { FastifyInstance } from 'fastify';
import { pool } from '../db.js';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/health', async () => {
    await pool.query('select 1');
    return { ok: true };
  });
}
