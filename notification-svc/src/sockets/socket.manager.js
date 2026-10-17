import jwt from 'jsonwebtoken';
import prisma from '../db/client.js';

export const activeSockets = new Map();

export default async function socketRoutes(fastify, options) {
  fastify.get('/ws', { websocket: true }, async (connection, req) => {
    const token = req.query.token;
    
    if (!token) {
      fastify.log.warn('Rejected: No token provided');
      connection.close(1008, 'Token required');
      return;
    }
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = String(decoded.id || decoded.username).trim();
      
      // FIX 1: Use connection.socket instead of the undefined "socket" variable
      activeSockets.set(userId, connection);
      
      // FIX 2: Fixed the typo "szie" to "size"
      fastify.log.info(`User ${userId} connected. Online: ${activeSockets.size}`);
      
      const dbSession = await prisma.websocketSession.create({
        data: { userId }
      });
      
      connection.on('message', (message) => {
        try {
          const data = JSON.parse(message.toString());
          if (data.type === 'PING') {
            connection.send(JSON.stringify({ type: 'PONG' }));
          }
        } catch (err) {
          // just ignore invalid JSON
        }
      });
      
      connection.on('close', async () => {
        activeSockets.delete(userId);
        fastify.log.info(`User ${userId} disconnected. Online: ${activeSockets.size}`);

        await prisma.websocketSession.update({
          where: { id: dbSession.id },
          data: { disconnectedAt: new Date() }
        });
      });
      
    } catch (error) {
      fastify.log.warn(`Rejected: ${error.message}`);
      // Use connection.socket.close if connection.close throws an error
      if(connection.close) {
          connection.close(1008, 'Unauthorized');
      } else {
          connection.socket.close(1008, 'Unauthorized');
      }
    }
  });
}