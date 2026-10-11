import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import dotenv from 'dotenv';
import socketRoutes from './sockets/socket.manager.js';
import internalRoutes from './routes/internal.routes.js';

dotenv.config();

const fastify = Fastify({ logger: true });

// 1. Register Plugins
fastify.register(fastifyWebsocket);

// 2. Register Routes
fastify.register(socketRoutes);
fastify.register(internalRoutes, { prefix: '/api/internal' });

// 3. Boot Server
const start = async () => {
  try {
    await fastify.listen({ port: 3001, host: '0.0.0.0' });
    console.log(`🚀 Notification service running on port 3001`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();