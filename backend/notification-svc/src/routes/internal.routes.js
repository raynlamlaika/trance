import { timingSafeEqual } from "node:crypto";
import { processNotification } from "../services/notification.service.js";
import { deleteUserData } from "../services/user-deletion.service.js";
import { activeSockets } from "../sockets/socket.manager.js";

export default async function internalRoutes(fastify, option) {
  fastify.post('/users/:userId/delete', async (request, reply) => {
    const userId = Number(request.params.userId);
    if (!Number.isInteger(userId) || userId < 1 || userId > 2147483647) {
      return reply.code(400).send({ error: 'Invalid user id' });
    }

    const result = await deleteUserData(userId);
    if (result.updated === 0) return reply.code(404).send({ error: 'User not found' });
    return { user_id: userId, ...result };
  });

  fastify.post('/presence', async (request, reply) => {
    const secret = process.env.NOTIFICATION_PRESENCE_KEY;
    if (!secret) return reply.code(503).send({ error: 'Presence service is not configured' });

    const expected = Buffer.from(`Bearer ${secret}`);
    const provided = Buffer.from(request.headers.authorization ?? '');
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
      return reply.code(401).send({ error: 'Unauthorized' });
    }

    const { userIds } = request.body ?? {};
    if (!Array.isArray(userIds) || userIds.length > 200 ||
        userIds.some((id) => !Number.isInteger(id) || id < 1 || id > 2147483647)) {
      return reply.code(400).send({ error: 'userIds must contain up to 200 positive integer user IDs' });
    }

    reply.header('Cache-Control', 'no-store');
    return {
      users: [...new Set(userIds)].map((userId) => ({
        userId,
        online: [...(activeSockets.get(String(userId)) ?? [])].some(
          (socket) => socket.readyState === socket.OPEN
        ),
      })),
    };
  });
  
  fastify.post('/notify', async (request, reply) => {
    const { targetedUserId, type, title, body, link, senderId, eventKey } = request.body;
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
    if (eventKey !== undefined && (
      typeof eventKey !== 'string' || !eventKey.trim() || eventKey.length > 128 || eventKey.includes('\0')
    )) {
      return reply.status(400).send({ error: 'Invalid event key' });
    }
    const notification = await processNotification(targetedUserId, type, title, body, link, senderId, eventKey);
    return reply.status(200).send({ success: true, data: notification });
  });
}
