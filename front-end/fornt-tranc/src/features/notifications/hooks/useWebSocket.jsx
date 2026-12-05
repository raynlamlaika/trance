import { createContext, useContext, useEffect, useMemo, useState, useRef } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { groupNotifications } from "../groupNotifications";

export const NOTIF_API_URL = `${window.location.origin}/m5`
// export const NOTIF_API_URL = import.meta.env.VITE_M5_API_URL || "http://localhost:3001";

const WebSocketContext = createContext(null);

export function WebSocketProvider({ children }) {
  const { auth } = useAuth();
  const accessToken = auth?.accessToken;
  // console.log(`the token is ${accessToken}`);
  // console.log("the connected user id is: ", user?.id);

  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  
  // THE FIX: Add a ref to track instant connection status for the socket callbacks
  const isConnectedRef = useRef(false); 
  
  const [lastEvent, setLastEvent] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const groupedNotifications = useMemo(() => groupNotifications(notifications), [notifications]);
  
  const reconnectTimeoutRef = useRef(null);
  const pingIntervalRef = useRef(null);

  useEffect(() => {
    if (!accessToken) {
      setIsConnected(false);
      isConnectedRef.current = false;
      setSocket(null);
      setNotifications([]);
      return;
    }

    let shouldReconnect = true;
    let hasAttemptedConnection = false;

    const fetchHistory = async () => {
      try {
        const notifApiUrl = `${NOTIF_API_URL}/api/notification`;
        const response = await fetch(notifApiUrl, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          }
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const oldData = await response.json();
        if (!shouldReconnect) return;

        setNotifications((prevList) => {
          const map = new Map(prevList.map((notification) => [notification.id, notification]));
          oldData.forEach((notification) => {
            if (!map.has(notification.id)) map.set(notification.id, notification);
          });
          return Array.from(map.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        });
      } catch (err) {
        console.error("[Notifications] Failed to fetch DB history:", err);
      }
    };

    fetchHistory();

    let ws = null;
    let reconnectDelay = 1000;

    const connect = () => {
      const wsBaseUrl = import.meta.env.VITE_WS_URL || NOTIF_API_URL;
      const url = new URL(`${wsBaseUrl.replace(/\/$/, "")}/ws`, window.location.href);
      if (url.protocol === "http:") url.protocol = "ws:";
      if (url.protocol === "https:") url.protocol = "wss:";
      url.searchParams.set("token", accessToken);
      const isReconnect = hasAttemptedConnection;
      hasAttemptedConnection = true;
      ws = new WebSocket(url);

      ws.onopen = () => {
        console.log("[WebSocket] Connected");
        
        // Update both the React State (for UI) and the Ref (for instant internal logic)
        setIsConnected(true);
        isConnectedRef.current = true;
        
        console.log("-------------------------------------------connected: ", isConnectedRef.current);
        
        reconnectDelay = 1000;
        if (isReconnect) fetchHistory();

        pingIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "PING" }));
          }
        }, 30000);
      };

      ws.onmessage = (event) => {
  try {
    const parsedData = JSON.parse(event.data);

    if (parsedData.type === "PONG") return;

    if (parsedData.type === "MARK_ALL_READ") {
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }))
      );
      return;
    }

    console.log("[WebSocket] Event received:", parsedData);
    setLastEvent(parsedData);

    const uniqueNotif = {
      ...parsedData,
      id: parsedData.id || Date.now() + Math.random(),
    };

    setNotifications((prevList) => {
      if (prevList.some((n) => n.id === uniqueNotif.id)) return prevList;
      return [uniqueNotif, ...prevList];
    });
  } catch (err) {
    console.error("[WebSocket] Failed to parse message:", err);
  }
}; 

      ws.onclose = (event) => {
        if (!shouldReconnect) return;
        console.warn("[WebSocket] Closed:", event.code, event.reason);
        console.log("Was it connected before closing: ", isConnectedRef.current);
        
        setIsConnected(false);
        isConnectedRef.current = false;
        
        console.log("Is it connected now: ", isConnectedRef.current);

        setSocket(null);
        if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
        
        if (shouldReconnect) {
          reconnectTimeoutRef.current = setTimeout(() => {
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
  }, [accessToken]);

  const markAllAsRead = async () => {
    if (!accessToken || !notifications.some((notification) => !notification.readAt)) return;

    const readAt = new Date().toISOString();
    setNotifications((previous) =>
      previous.map((notification) => notification.readAt ? notification : { ...notification, readAt })
    );

    try {
      const response = await fetch(`${NOTIF_API_URL}/api/notification/read-all`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({}),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      setNotifications((previous) =>
        previous.map((notification) =>
          notification.readAt === readAt ? { ...notification, readAt: null } : notification
        )
      );
      console.error("Failed to mark notifications as read:", error);
    }
  };

  const value = {
    socket,
    isConnected,
    lastEvent,
    notifications: groupedNotifications,
    markAllAsRead
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocketContext() {
  const context = useContext(WebSocketContext);
  if (!context) throw new Error("Must be used within WebSocketProvider");
  return context;
}













