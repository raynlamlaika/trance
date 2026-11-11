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
    // if (!accessToken || !user) {
    //   setIsConnected(false);
    //   setSocket(null);
    //   return;
    // }

    let ws = null;
    let shouldReconnect = true;
    let reconnectDelay = 1000; // Start with a 1-second delay

    const connect = () => {
      const MOCKED_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IlVTRVJfMTIzIiwidXNlcm5hbWUiOiJheW91YnNfc2lzIiwiaWF0IjoxNzkyMTY4MjQ1fQ.1tXfHYHjH84YRxdKDS9v_24XEiE5f6pBPlKRrlgDeok"
      const wsBaseUrl = import.meta.env.VITE_WS_URL || "ws://localhost:3001";
      ws = new WebSocket(`ws://localhost:3001/ws?token=${MOCKED_TOKEN}`);

      // ====> on Open
      ws.onopen = () => {
        console.log("[WebSocket] Connected to the notification server");
        setIsConnected(true);
        reconnectDelay = 1000; // Reset delay on successful connection

        // Start Heartbeat: Send a tiny ping every 30 seconds to keep connection alive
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
          
          // Ignore the server's heartbeat response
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

        // Clear heartbeat immediately
        if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);

        if (shouldReconnect) {
          // Exponential Backoff: Multiply delay by 1.5, cap at 30 seconds
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`[WebSocket] Attempting reconnect in ${reconnectDelay}ms...`);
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