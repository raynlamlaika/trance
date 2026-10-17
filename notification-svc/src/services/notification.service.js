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
   // . FARWARD/SEND IF CONNECTED
// Force the incoming ID to be a clean string without hidden spaces
const cleanId = String(targetUserId).trim();

console.log(`🔍 Trying to fetch: "${cleanId}"`);

if (activeSockets.has(cleanId)) {
  const userSocket = activeSockets.get(cleanId);
  
  if (userSocket) {
    console.log(`🎯 SOCKET FOUND AND VALID! Sending message...`);
    userSocket.send(JSON.stringify(newNotification));
  } else {
    console.log(`⚠️ THE KEY EXISTS, BUT THE SOCKET OBJECT IS EMPTY/UNDEFINED!`);
  }
} else {
  console.log(`❌ STILL NOT FOUND. Map keys:`, Array.from(activeSockets.keys()));
}
    // if (userSocket) {
    //   userSocket.send(JSON.stringify(newNotification));
    // }
    return newNotification;
  } catch (error) {
    console.error('Notification processing failed:', error);
    throw error;
  }
}