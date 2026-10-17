import { processNotification } from "../services/notification.service.js";

export default async function internalRoutes(fastify, option) {
  
  fastify.post('/notify', async (request, reply) => {
    const { targetedUserId, type, title, body } = request.body;
    if (!targetedUserId || !type || !title || !body) {
      return reply.status(400).send({ error: 'Missing required fields' });
    }
    const notification = await processNotification(targetedUserId, type, title, body);
    return reply.status(200).send({ success: true, data: notification });
  });
}