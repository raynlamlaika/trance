import prisma from "../db/client.js";
import { activeSockets } from "../sockets/socket.manager.js";

export async function processNotification(targetUserId, type, title, body) {
  try {
    // . BROADCAST
    if (targetUserId === 'ALL'){
      const payload = JSON.stringify({ type, title, body, createdAt: new Date() });
      for (const socket of activeSockets.values()) {
        socket.send(payload);
      }
      return { sucess: true, broadcast: true};
    }
    // . UNICAST
    const newNotification = await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: type,
        title: title,
        body: body,
      }
    });
    // . FARWARD/SEND IF CONNECTED
    const userSocket = activeSockets.get(targetUserId);
    if (userSocket) {
      userSocket.send(JSON.stringify(newNotification));
    }
    return newNotification;
  } catch (error) {
    console.error('Notification processing failed:', error);
    throw error;
  }
}