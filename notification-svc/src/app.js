import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';

const fastify = Fastify({ logger: true });

fastify.register(cors, { origin: '*' });
fastify.register(websocket);

fastify.get('/health', async (request, reply) => {
  return { status: 'healthy', service: 'notification-svc' };
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log(`Notification service running on http://localhost:3000`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();