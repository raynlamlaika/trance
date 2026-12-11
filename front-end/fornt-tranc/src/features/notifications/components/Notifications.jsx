import { useState, useEffect, useRef } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { useWebSocketContext } from "@/features/notifications/hooks/useWebSocket";
import NotificationReadButton from "./NotificationReadButton";

export default function Notification() {
  const { isConnected, notifications, unreadCount } = useWebSocketContext();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block shrink-0" ref={dropdownRef}>
      <button 
        type="button"
        aria-label="Notifications"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="relative p-2 text-gray-400 hover:text-white transition-colors focus:outline-none"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] bg-surface border border-border rounded-lg shadow-xl z-50 overflow-hidden text-left">
          <div className="flex justify-between items-center px-4 py-3 border-b border-border bg-background/50">
            <span className="font-semibold text-white">Notifications</span>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span className="text-xs text-gray-400">{isConnected ? "Live" : "Offliiiiine"}</span>
            </div>
          </div>

          <ul className="max-h-[350px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-0 p-0 list-none">
            {notifications.length === 0 ? (
              <li className="px-6 py-8 text-center text-gray-400 text-sm">
                No new notifications
              </li>
            ) : (
              notifications.slice(0, 4).map((notif) => (
                <li key={notif.id} className="border-b border-border/50 hover:bg-white/5 transition-colors">
                  <Link to={notif.link || "/notifications"} onClick={() => setIsOpen(false)} className="block px-4 pt-3 pb-1">
                    <div className="flex items-start gap-2 text-sm font-medium text-white">
                      {!notif.readAt && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
                      {notif.title}
                    </div>
                    <div className="text-xs text-gray-400 mt-1 line-clamp-2">
                      {notif.messageCount > 1 ? `${notif.messageCount} messages. ${notif.body}` : notif.body}
                    </div>
                  </Link>
                  <NotificationReadButton notification={notif} className="mx-3 mb-2 px-2 py-1 text-xs text-gray-400 hover:bg-white/10 hover:text-white" />
                </li>
              ))
            )}
          </ul>
          
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-t border-border bg-background/50">
            <NotificationReadButton className="px-2 py-1 text-xs text-gray-400 hover:bg-white/10 hover:text-white" />
            <Link to="/notifications" onClick={() => setIsOpen(false)} className="px-2 py-1 text-xs text-primary hover:text-primary/80">
              View all history
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
