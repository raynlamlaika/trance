import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { NOTIFICATION_API_BASE_URL } from "@/lib/config";
import { groupNotifications } from "../groupNotifications";

export const NOTIF_API_URL = `${window.location.origin}/m5`;
const HISTORY_URL = `${NOTIF_API_URL}/api/notification`;
const WebSocketContext = createContext(null);

function mergeNotifications(current, incoming) {
  const byId = new Map(current.map((notification) => [notification.id, notification]));
  for (const notification of incoming) byId.set(notification.id, notification);
  return [...byId.values()].sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt) || Number(b.id) - Number(a.id)
  );
}

export function WebSocketProvider({ children }) {
  const { auth } = useAuth();
  const accessToken = auth?.accessToken;
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);
  const [notificationHistory, setNotificationHistory] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [nextCursor, setNextCursor] = useState(null);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [notificationHistoryError, setNotificationHistoryError] = useState("");
  const notifications = useMemo(() => groupNotifications(notificationHistory), [notificationHistory]);
  const actions = useRef(null);

  useEffect(() => {
    setSocket(null);
    setIsConnected(false);
    setLastEvent(null);
    setNotificationHistory([]);
    setUnreadCount(0);
    setNextCursor(null);
    setIsLoadingNotifications(false);
    setNotificationHistoryError("");
    if (!accessToken) return;

    const controller = new AbortController();
    const { signal } = controller;
    let ws;
    let ping;
    let reconnect;
    let reconnectDelay = 1000;
    let cursor = null;
    let historyRequest;
    let countVersion = 0;
    let broadcastId = 0;

    async function request(path = "", method = "GET") {
      const response = await fetch(`${HISTORY_URL}${path}`, {
        method,
        headers: { Authorization: `Bearer ${accessToken}` },
        signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }

    async function refreshUnreadCount() {
      const version = ++countVersion;
      try {
        const { unreadCount: count } = await request("/unread-count");
        if (!signal.aborted && version === countVersion) setUnreadCount(count);
      } catch {
        // Keep the last count until a later refresh succeeds.
      }
    }

    async function loadHistory(before = null) {
      const pending = { received: [], readUpdates: [] };
      historyRequest = pending;
      setIsLoadingNotifications(true);
      setNotificationHistoryError("");
      try {
        const page = await request(before === null ? "" : `?before=${before}`);
        if (signal.aborted || historyRequest !== pending) return false;
        cursor = page.nextCursor;
        setNextCursor(cursor);
        const incoming = mergeNotifications(page.notifications, pending.received);
        const updated = pending.readUpdates.reduce((rows, apply) => apply(rows), incoming);
        setNotificationHistory((previous) => mergeNotifications(
          before === null ? previous.filter(({ id }) => typeof id === "string") : previous,
          updated,
        ));
        return true;
      } catch {
        if (!signal.aborted && historyRequest === pending) {
          setNotificationHistoryError("Could not load notifications.");
        }
        return false;
      } finally {
        if (!signal.aborted && historyRequest === pending) {
          historyRequest = null;
          setIsLoadingNotifications(false);
        }
      }
    }

    function updateReadStatus(apply) {
      if (signal.aborted) return;
      historyRequest?.readUpdates.push(apply);
      setNotificationHistory(apply);
    }

    function applyReadStatus({ id, readAt }) {
      updateReadStatus((rows) => rows.map((row) => row.id === id ? { ...row, readAt } : row));
    }

    function applyMarkAllRead(readAt) {
      updateReadStatus((rows) => rows.map((row) =>
        !row.readAt && new Date(row.createdAt) <= new Date(readAt) ? { ...row, readAt } : row
      ));
    }

    actions.current = {
      loadMoreNotifications() {
        if (!historyRequest) return loadHistory(cursor);
      },
      async setNotificationRead(idOrIds, isRead) {
        const ids = (Array.isArray(idOrIds) ? idOrIds : [idOrIds]).filter(Number.isInteger);
        const results = await Promise.allSettled(ids.map(async (id) => {
          const updated = await request(`/${id}/${isRead ? "read" : "unread"}`, "PATCH");
          applyReadStatus(updated);
        }));
        if (signal.aborted) return;
        void refreshUnreadCount();
        const failure = results.find(({ status }) => status === "rejected");
        if (failure) throw failure.reason;
      },
      async markAllAsRead() {
        const { readAt } = await request("/read-all", "PATCH");
        if (signal.aborted) return;
        applyMarkAllRead(readAt);
        void refreshUnreadCount();
      },
    };

    function connect() {
      const url = new URL(`${NOTIF_API_URL}/ws`);
      url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
      url.searchParams.set("token", accessToken);
      ws = new WebSocket(url);
      setSocket(ws);

      ws.onopen = () => {
        if (signal.aborted) return;
        setIsConnected(true);
        reconnectDelay = 1000;
        // Refresh once connected to recover events missed while the socket was down.
        void loadHistory();
        void refreshUnreadCount();
        ping = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "PING" }));
        }, 30000);
      };

      ws.onmessage = ({ data }) => {
        if (signal.aborted) return;
        let event;
        try {
          event = JSON.parse(data);
        } catch {
          return;
        }
        if (!event || event.type === "PONG") return;
        if (event.type === "MARK_ALL_READ") {
          applyMarkAllRead(event.readAt);
        } else if (event.type === "NOTIFICATION_READ_STATUS") {
          applyReadStatus(event);
        } else {
          setLastEvent(event);
          const row = { ...event, id: event.id ?? `broadcast-${++broadcastId}` };
          historyRequest?.received.push(row);
          setNotificationHistory((previous) => mergeNotifications(previous, [row]));
        }
        void refreshUnreadCount();
      };

      ws.onclose = () => {
        if (signal.aborted) return;
        setIsConnected(false);
        setSocket(null);
        clearInterval(ping);
        reconnect = setTimeout(() => {
          reconnectDelay = Math.min(reconnectDelay * 1.5, 30000);
          connect();
        }, reconnectDelay);
      };
    }

    void loadHistory();
    void refreshUnreadCount();
    connect();

    return () => {
      controller.abort();
      actions.current = null;
      clearTimeout(reconnect);
      clearInterval(ping);
      ws?.close();
    };
  }, [accessToken]);

  return (
    <WebSocketContext.Provider value={{
      socket,
      isConnected,
      lastEvent,
      notifications,
      notificationHistory,
      unreadCount,
      hasMoreNotifications: nextCursor !== null,
      isLoadingNotifications,
      notificationHistoryError,
      loadMoreNotifications: () => actions.current?.loadMoreNotifications(),
      setNotificationRead: (idOrIds, isRead) => actions.current?.setNotificationRead(idOrIds, isRead),
      markAllAsRead: () => actions.current?.markAllAsRead(),
    }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocketContext() {
  const context = useContext(WebSocketContext);
  if (!context) throw new Error("Must be used within WebSocketProvider");
  return context;
}
