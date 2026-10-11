import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const fastify = Fastify({ logger: true });

// The Connection Registry (Server RAM)
const activeSockets = new Map();

// Register the WebSocket plugin
fastify.register(fastifyWebsocket);

fastify.register(async function (fastify) {
  // The Gateway: Intercept the React handshake
  fastify.get('/ws', { websocket: true }, (connection, req) => {
    const token = req.query.token;

    if (!token) {
      fastify.log.warn('No token provided. Closing connection.');
      connection.socket.close(1008, 'Token required');
      return;
    }

    try {
      // Mathematically verify the token using M1's secret
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.id; // Or decoded.username/email depending on your M1 payload

      // Save the socket to RAM
      activeSockets.set(userId, connection.socket);
      fastify.log.info(`User ${userId} connected. Total active: ${activeSockets.size}`);

      // Handle the kill-switch if they disconnect
      connection.socket.on('close', () => {
        activeSockets.delete(userId);
        fastify.log.info(`User ${userId} disconnected. Total active: ${activeSockets.size}`);
      });

    } catch (error) {
      // The token was fake or expired. Drop the connection instantly.
      fastify.log.warn(`Unauthorized WebSocket connection attempt: ${error.message}`);
      connection.socket.close(1008, 'Unauthorized');
    }
  });
});

// Start the server on port 3001
const start = async () => {
  try {
    // Listen on 0.0.0.0 so Docker can map the port properly
    await fastify.listen({ port: 3001, host: '0.0.0.0' });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();