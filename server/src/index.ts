import Fastify from 'fastify';
import cors from '@fastify/cors';
import { healthRoutes } from './routes/health.js';
import { roomRoutes } from './routes/rooms.js';
import { reservationRoutes } from './routes/reservations.js';

const app = Fastify({ logger: true });

app.register(cors, { origin: process.env.WEB_ORIGIN ?? 'http://localhost:3001', methods: ['GET', 'POST', 'PATCH'] });
app.register(healthRoutes);
app.register(roomRoutes)
app.register(reservationRoutes)

try {
  await app.listen({ port: Number(process.env.PORT ?? 3000) });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
