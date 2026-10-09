import { createContext, useContext, useEffect, useState, useRef } from "react";
import { useAuth } from "@/components/auth/hooks/useAuth";

const WebSocketContext = createContext(null);

export function WebSocketProvider({ children }) {
  const { accessToken, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);
  const reconnectTimeoutRef = useRef(null);

  useEffect(() => {
    if (!accessToken || !user) {
      setIsConnected(false);
      setSocket(null);
      return;
    }

    let ws = null;
    let shouldReconnect = true;

    const connect = () => {

	
      const wsBaseUrl = import.meta.env.VITE_WS_URL || "ws://localhost:3001";

      // returns a new wss object and immediately attempts to establish a cnx witht the given url
	  // we inject the recieved access token directly into the URL as a query params 
	  ws = new WebSocket(`${wsBaseUrl}/ws?token=${encodeURIComponent(accessToken)}`);

	 // ====> on Open
      ws.onopen = () => {
		console.log("[WebSocket] Connected to the notification server");
		setIsConnected(true);
	  }
     // ====> on Message
      ws.onmessage = (event) => {
		try {
			const parsedData = JSON.parse(event.data);
			console.log("[WebSocker] Event received:", parsedData);
			setLastEvent(parsedData);
		} catch (err) {
			console.error("[WebSocket] Failed to parse message:", event.data, err);
		}
	  };
     // ====> on Error
	  ws.onerror = (error) => {
		console.log("[WebSocket] Error encountred:", error);
	  }
     // ====> on Close
	  ws.onclose = (event) => {
		console.warn(`[WebSocket] CLosed (code: ${event.code}, reason: ${event.reason || "none"})`);
		setIsConnected(false);
		setSocket(null);

		if (shouldReconnect){
			reconnectTimeoutRef.current = setTimeout(() => {
				console.log("[WebSocket] Attempting reconnecting...");
				connect();
			}, 5000)
		}
	  };
      setSocket(ws);
    };
    connect();
    return () => {
      shouldReconnect = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (ws) {
        ws.close();
      }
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