import prisma from "../db/client.js";
import { activeSockets } from "../sockets/socket.manager.js";

export async function processNotification(targetUserId, type, title, body, link, senderId) {
  try {
    // . BROADCAST
    if (targetUserId === 'ALL'){
      const payload = JSON.stringify({ type, title, body, link, createdAt: new Date() });
      
      // FIX: activeSockets.values() returns Sets of tabs, so we need a nested loop
      for (const userTabs of activeSockets.values()) {
        for (const connection of userTabs) {
          connection.send(payload);
        }
      }
      return { success: true, broadcast: true }; 
    }
    
    // . UNICAST
    const newNotification = await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: type,
        title: title,
        body: body,
        link: link,
        senderId,
      }
    });
    
    const userTabs = activeSockets.get(String(targetUserId).trim());
    if (!userTabs?.size) return newNotification;

    const payload = JSON.stringify(newNotification);
    const logSendError = (error) => {
      if (error) console.warn('Notification WebSocket send failed:', error);
    };

    for (const connection of userTabs) {
      if (connection.readyState !== connection.OPEN) continue;

      try {
        connection.send(payload, logSendError);
      } catch (error) {
        logSendError(error);
      }
    }
    
    return newNotification;
  } catch (error) {
    console.error('Notification processing failed:', error);
    throw error;
  }
}
