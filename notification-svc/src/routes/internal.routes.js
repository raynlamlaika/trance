import { processNotification } from '../services/notification.service.js';

export default async function internalRoutes(fastify, options) {
  // POST /api/internal/notify
  fastify.post('/notify', async (request, reply) => {
    const { targetUsername, type, message } = request.body;

    if (!targetUsername || !type || !message) {
      return reply.status(400).send({ error: 'Missing required fields' });
    }

    const notification = await processNotification(targetUsername, type, message);
    
    return reply.status(200).send({ success: true, data: notification });
  });
}