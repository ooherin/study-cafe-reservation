import type { FastifyInstance } from "fastify";
import { pool } from '../db.js'

export async function roomRoutes(app: FastifyInstance) {
    app.get('/rooms', async () => {
        const { rows } = await pool.query('SELECT * FROM rooms ORDER BY id');
        return rows
    })
}