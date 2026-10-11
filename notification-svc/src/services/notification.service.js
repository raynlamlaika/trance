import { prisma } from '../db/prisma.js';
import { activeSockets } from '../sockets/socket.manager.js';

export async function processNotification(targetUsername, type, message) {
  try {
    // 1. STORE: Persist to disk for offline safety
    const newNotification = await prisma.notification.create({
      data: {
        username: targetUsername, 
        type: type,
        message: message,
        read: false
      }
    });

    // 2. FORWARD: Check RAM and push if online
    const userSocket = activeSockets.get(targetUsername);
    
    if (userSocket) {
      userSocket.send(JSON.stringify(newNotification));
    }

    return newNotification;
  } catch (error) {
    console.error('Notification processing failed:', error);
    throw error;
  }
}