import { processNotification } from "../services/notification.service.js";

export default async function internalRoutes(fastify, option) {
  
  fastify.post('/notify', async (request, reply) => {
    console.log("RECEIVED BODY:", request.body);
    const { targetedUserId, type, title, body, link, senderId } = request.body;
    if (!targetedUserId || !type || !title || !body || !link) {
      if (!targetedUserId)
        return reply.status(400).send({ error: 'Missing required id' });
      else if (!type)
        return reply.status(400).send({ error: 'Missing required fields type' });
      else if (!title)
        return reply.status(400).send({ error: 'Missing required fields title' });
      else if (!body)
        return reply.status(400).send({ error: 'Missing required fields body' });
      else  if (!link)
        return reply.status(400).send({ error: 'Missing required fields link' });
      
    }
    if (senderId != null && (!Number.isInteger(senderId) || senderId < 1 || senderId > 2147483647)) {
      return reply.status(400).send({ error: 'Invalid sender ID' });
    }
    const notification = await processNotification(targetedUserId, type, title, body, link, senderId);
    return reply.status(200).send({ success: true, data: notification });
  });
}
