import jwt from 'jsonwebtoken';
import prisma from '../db/client.js';

// Now stores a Set of connections per user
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
      
      // --- FIX 1: Initialize a Set if it's their first tab, then add this connection ---
      if (!activeSockets.has(userId)) {
        activeSockets.set(userId, new Set());
      }
      activeSockets.get(userId).add(connection);
      
      fastify.log.info(`User ${userId} connected a tab. Total unique online users: ${activeSockets.size}`);
      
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
        }
      });
      
      connection.on('close', async () => {
        // --- FIX 2: Only remove this specific tab. ---
        const userSockets = activeSockets.get(userId);
        if (userSockets) {
          userSockets.delete(connection);
          
          // --- FIX 3: If it's their very last tab, clean up the Map and update Prisma ---
          if (userSockets.size === 0) {
            activeSockets.delete(userId);
            fastify.log.info(`User ${userId} fully disconnected. Online: ${activeSockets.size}`);

            await prisma.websocketSession.update({
              where: { id: dbSession.id },
              data: { disconnectedAt: new Date() }
            });
          }
        }
      });
      
    } catch (error) {
      request.log.warn(`JWT verify failed: ${error.message}`);
      fastify.log.warn(`Rejected: ${error.message}`);
      // Use connection.socket.close if connection.close throws an error
      if (connection.close) {
          connection.close(1008, 'Unauthorized');
      } else {
          connection.socket.close(1008, 'Unauthorized');
      }
    }
  });
}