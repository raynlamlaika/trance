import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import dotenv from 'dotenv';
import cors from '@fastify/cors'

import socketRoutes from './sockets/socket.manager.js';
import internalRoutes from './routes/internal.routes.js';
import clientRoutes from './routes/client.routes.js';
import prisma from './db/client.js';

dotenv.config();
const fastify = Fastify({ logger: true });

fastify.register(cors, {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH' , 'DELETE', 'OPTIONS'],
});

fastify.register(fastifyWebsocket);

fastify.register(socketRoutes, { prefix: '/m5' });
fastify.register(internalRoutes, { prefix: '/api/internal' });
fastify.register(clientRoutes, { prefix: '/m5/api/notification' });

const start = async () => {
  try{
    // Bring existing notification databases up to date before serving requests.
    await prisma.$executeRaw`ALTER TABLE "notifications" ADD COLUMN IF NOT EXISTS "link" TEXT`;
    await prisma.$executeRaw`ALTER TABLE "notifications" ADD COLUMN IF NOT EXISTS "sender_id" INTEGER`;
    await prisma.$executeRaw`ALTER TABLE "notifications" ADD COLUMN IF NOT EXISTS "event_key" TEXT`;
    await prisma.$executeRaw`CREATE UNIQUE INDEX IF NOT EXISTS "notifications_user_id_event_key_key"
      ON "notifications" ("user_id", "event_key")`;
    await prisma.$executeRaw`DROP TABLE IF EXISTS "analytics_snapshots", "exports", "websocket_sessions"`;
    await fastify.listen({ port: 3001, host: '0.0.0.0' });
    fastify.log.info(`Notification service running on port 3001`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
