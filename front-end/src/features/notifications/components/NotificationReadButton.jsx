import { useState } from "react";
import { toast } from "sonner";
import { useWebSocketContext } from "@/features/notifications/hooks/useWebSocket";

export default function NotificationReadButton({ notification, className = "", children }) {
  const { unreadCount, markAllAsRead, setNotificationRead } = useWebSocketContext();
  const [isSaving, setIsSaving] = useState(false);
  const isRead = Boolean(notification?.readAt);
  const label = notification ? (isRead ? "Mark as unread" : "Mark as read") : "Mark all as read";

  // Broadcasts shown live do not have a database record to update.
  if (notification && (!Number.isInteger(notification.id) || notification.id < 1 || notification.id > 2147483647)) {
    return null;
  }

  const handleClick = async () => {
    setIsSaving(true);
    try {
      if (notification) {
        await setNotificationRead(notification.notificationIds ?? notification.id, !isRead);
      } else {
        await markAllAsRead();
      }
    } catch {
      toast.error("Could not update the notification status.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <button
      type="button"
      disabled={isSaving || (!notification && unreadCount === 0)}
      onClick={handleClick}
      className={`shrink-0 rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 ${className}`}
    >
      {children}
      {isSaving ? "Saving…" : label}
    </button>
  );
}
