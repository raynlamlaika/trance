import jwt from 'jsonwebtoken';
import prisma from '../db/client.js';

export const activeSockets = new Map();
export default async function socketRoutes(fastify, options) {
  fastify.get('ws', { websocket: true }, async (connection, req) => {
    const token = req.query.token;
    if (!token) {
      fastify.log.warn('Rejected: No token provided');
      connection.socket.close(1008, 'Token required');
      return;
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = String(decoded.id || decoded.username);
      activeSockets.set(userId, connection.socket);
      fastify.log.info(`User ${userId} connected. Online: ${activeSockets.szie}`);
      const dbSession = await prisma.websocketSession.create({
        data: { userId }
      });
      connection.socket.on('message', (message) => {
        try {
          const data = JSON.parse(message.toString());
          if (data.type === 'PING') {
            connection.socket.send(JSON.stringify({ type: 'PONG' }));
          }
        } catch (err)
        {
          //just ignore invalid JSON
        }
      });
      connection.socket.on('close', async () => {
        activeSockets.delete(userId);
        fastify.log.info(`User ${userId} disconnected. Online: ${activeSockets.size}`);

        await prisma.websocketSession.update({
          where: { id: dbSession.id },
          data: { disconnected: new Date() }
        });
      })
      
    }catch (error)
    {
      fastify.log.warn(`Rejected: ${error.message}`);
      connection.socket.close(1008, 'Unauthorized');
    }
  });
}