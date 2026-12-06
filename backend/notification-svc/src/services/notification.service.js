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
    
    // . FORWARD/SEND IF CONNECTED
    const cleanId = String(targetUserId).trim();
    console.log(`🔍 Trying to fetch: "${cleanId}"`);

    if (activeSockets.has(cleanId)) {
      const userTabs = activeSockets.get(cleanId); // This is now a Set!
      
      if (userTabs && userTabs.size > 0) {
        console.log(`🎯 SOCKET FOUND AND VALID! Sending message to ${userTabs.size} tab(s)...`);
        
        // FIX: Loop through the Set to send to every open tab
        for (const connection of userTabs) {
          connection.send(JSON.stringify(newNotification));
        }
      } else {
        console.log(`⚠️ THE KEY EXISTS, BUT THE SET IS EMPTY!`);
      }
    } else {
      console.log(`❌ STILL NOT FOUND. Map keys:`, Array.from(activeSockets.keys()));
    }
    
    return newNotification;
  } catch (error) {
    console.error('Notification processing failed:', error);
    throw error;
  }
}
