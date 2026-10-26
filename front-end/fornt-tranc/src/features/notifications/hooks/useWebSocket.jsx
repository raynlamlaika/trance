import { createContext, useContext, useEffect, useState, useRef } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";

const WebSocketContext = createContext(null);

export function WebSocketProvider({ children }) {
  const { accessToken, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);
  
  const reconnectTimeoutRef = useRef(null);
  const pingIntervalRef = useRef(null);

  useEffect(() => {
    if (!accessToken ) {
    //   setIsConnected(false);
    //   setSocket(null);
		console.log("ẗhs  sthehehheehe ",  accessToken);
      return;
    }
	console.log("qgweofyqwebbvliqdakbẗhs  sthehehheehe ",  accessToken);


    let ws = null;
    let shouldReconnect = true;
    let reconnectDelay = 1000;

    const connect = () => {
      const wsBaseUrl = import.meta.env.VITE_WS_URL || "ws://localhost:3001";
      
      ws = new WebSocket(`${wsBaseUrl}/ws?token=${accessToken}`);

      // ====> on Open
      ws.onopen = () => {
        console.log("[WebSocket] Connected to the notification server");
        setIsConnected(true);
        reconnectDelay = 1000;

        pingIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "PING" }));
          }
        }, 30000);
      };

      // ====> on Message
      ws.onmessage = (event) => {
        try {
          const parsedData = JSON.parse(event.data);
          if (parsedData.type === "PONG") return; 
          
          console.log("[WebSocket] Event received:", parsedData);
          setLastEvent(parsedData);
        } catch (err) {
          console.error("[WebSocket] Failed to parse message:", event.data, err);
        }
      };

      // ====> on Error
      ws.onerror = (error) => {
        console.log("[WebSocket] Error encountered:", error);
      };

      // ====> on Close
      ws.onclose = (event) => {
        console.warn(`[WebSocket] Closed (code: ${event.code}, reason: ${event.reason || "none"})`);
        setIsConnected(false);
        setSocket(null);

        if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);

        if (shouldReconnect) {
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`[WebSocket] Attempting reconnect in ${reconnectDelay}ms...`);
            // 4. FIXED TYPO: Added the * multiplier here
            reconnectDelay = Math.min(reconnectDelay * 1.5, 30000); 
            connect();
          }, reconnectDelay);
        }
      };

      setSocket(ws);
    };

    connect();

    return () => {
      shouldReconnect = false;
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
      if (ws) ws.close();
    };
  }, [accessToken, user]);

  const value = {
    socket,
    isConnected,
    lastEvent,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocketContext() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocketContext must be used within a WebSocketProvider");
  }
  return context;
}