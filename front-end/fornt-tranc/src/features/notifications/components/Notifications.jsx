import { useState, useEffect, useRef } from "react";
import { Bell } from "lucide-react";
// import { useWebSocketContext } from "@/features/notifications/hooks/useWebSocket"; 
import { useWebSocketContext } from "@/features/notifications/hooks/useWebSocket";
// ^ Adjust import path if needed

export default function Notification() {
  const { lastEvent, isConnected } = useWebSocketContext();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // 1. Listen for live WebSocket messages
  useEffect(() => {
    if (lastEvent && lastEvent.id) {
      setNotifications((prevList) => {
        // Prevent duplicate notifications in React Strict Mode
        const alreadyExists = prevList.some((notif) => notif.id === lastEvent.id);
        if (alreadyExists) return prevList;
        return [lastEvent, ...prevList];
      });
    }
  }, [lastEvent]);

  // Close dropdown if clicked outside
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
    <div className="relative inline-block" ref={dropdownRef}>
      {/* The Bell Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="relative p-2 text-gray-400 hover:text-white transition-colors focus:outline-none"
      >
        <Bell size={24} />
        {/* Unread Badge */}
        {notifications.length > 0 && (
          <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            {notifications.length > 99 ? '99+' : notifications.length}
          </span>
        )}
      </button>

      {/* The Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-surface border border-border rounded-lg shadow-xl z-50 overflow-hidden text-left">
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-3 border-b border-border bg-background/50">
            <span className="font-semibold text-white">Notifications</span>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span className="text-xs text-gray-400">
                {isConnected ? "Live" : "Offline"}
              </span>
            </div>
          </div>

          {/* Notification List */}
          <ul className="max-h-[350px] overflow-y-auto m-0 p-0 list-none">
            {notifications.length === 0 ? (
              <li className="px-6 py-8 text-center text-gray-400 text-sm">
                No new notifications
              </li>
            ) : (
              notifications.map((notif) => (
                <li key={notif.id} className="p-4 border-b border-border/50 hover:bg-white/5 transition-colors">
                  <div className="font-medium text-sm text-white">
                    {notif.title}
                  </div>
                  <div className="text-xs text-gray-400 mt-1 line-clamp-2">
                    {notif.body}
                  </div>
                </li>
              ))
            )}
          </ul>
          
          {/* Footer Link to full page */}
          <div className="p-2 border-t border-border bg-background/50 text-center">
             <a href="/notifications" className="text-xs text-primary hover:text-primary/80 transition-colors">
               View all history
             </a>
          </div>
        </div>
      )}
    </div>
  );
}