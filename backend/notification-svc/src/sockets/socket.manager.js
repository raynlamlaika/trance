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
      
      const dbSession = prisma.websocketSession.create({ data: { userId } })
        .catch((error) => {
          req.log.warn({ err: error, userId }, 'Could not record WebSocket session');
          return null;
        });

      let awaitingPong = false;
      connection.on('pong', () => { awaitingPong = false; });
      const heartbeat = setInterval(() => {
        if (connection.readyState !== connection.OPEN) return;
        if (awaitingPong) {
          connection.terminate();
          return;
        }
        awaitingPong = true;
        connection.ping();
      }, 30000);
      heartbeat.unref();
      
      connection.on('message', (message) => {
        try {
          const data = JSON.parse(message.toString());
          if (data.type ===   'PING') {
            connection.send(JSON.stringify({ type: 'PONG' }));
          }
        } catch (err) {
        }
      });
      
      connection.on('close', async () => {
        clearInterval(heartbeat);
        // --- FIX 2: Only remove this specific tab. ---
        const userSockets = activeSockets.get(userId);
        if (userSockets) {
          userSockets.delete(connection);
          
          if (userSockets.size === 0) {
            activeSockets.delete(userId);
            fastify.log.info(`User ${userId} fully disconnected. Online: ${activeSockets.size}`);
          }
        }
        try {
          const session = await dbSession;
          if (session) {
            await prisma.websocketSession.update({
              where: { id: session.id },
              data: { disconnectedAt: new Date() }
            });
          }
        } catch (error) {
          req.log.warn({ err: error, userId }, 'Could not close WebSocket session record');
        }
      });
      
    } catch (error) {
      req.log.warn(`Notification WebSocket setup failed: ${error.message}`);
      connection.close(1008, 'Unauthorized');
    }
  });
}
