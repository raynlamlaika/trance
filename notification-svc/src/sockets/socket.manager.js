import jwt from 'jsonwebtoken';

// The central registry holding all live TCP connections in RAM
export const activeSockets = new Map();

// Fastify plugin to handle the WebSocket routes
export default async function socketRoutes(fastify, options) {
  fastify.get('/ws', { websocket: true }, (connection, req) => {
    const token = req.query.token;

    if (!token) {
      fastify.log.warn('WebSocket rejected: No token provided in URL');
      connection.socket.close(1008, 'Token required');
      return;
    }

    try {
      // Mathematically verify M1's token using your shared secret
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // M1 packs { email, username } into the token, so we map the socket using username
      const userKey = decoded.username; 

      // Save the open pipe to RAM
      activeSockets.set(userKey, connection.socket);
      fastify.log.info(`🟢 User ${userKey} connected. Total online: ${activeSockets.size}`);

      // The Kill Switch: Clean up RAM when the user's Wi-Fi drops or they log out
      connection.socket.on('close', () => {
        activeSockets.delete(userKey);
        fastify.log.info(`🔴 User ${userKey} disconnected. Total online: ${activeSockets.size}`);
      });

    } catch (error) {
      // Token is forged, expired, or tampered with. Slam the door.
      fastify.log.warn(`WebSocket rejected: ${error.message}`);
      connection.socket.close(1008, 'Unauthorized');
    }
  });
}