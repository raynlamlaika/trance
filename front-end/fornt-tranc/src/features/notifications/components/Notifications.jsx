import { useState, useEffect, useRef } from "react";
import { Bell } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useWebSocketContext } from "@/features/notifications/hooks/useWebSocket";

export default function Notification() {
  const { isConnected, notifications, markAllAsRead } = useWebSocketContext();
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNotificationClick = (notif) => {
    setIsOpen(false);
    // Deep linking: navigate to the specific link if provided by the backend
    if (notif.link) {
      navigate(notif.link);
    } else {
      navigate("/notifications");
    }
  };

  return (
    <div className="relative inline-block shrink-0" ref={dropdownRef}>
      <button 
        aria-label="Notifications"
        aria-expanded={isOpen}
        onClick={() => {
          if (!isOpen) void markAllAsRead();
          setIsOpen(!isOpen);
        }}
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
              {
                console.log("is connected", isConnected)
              }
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
                <li 
                  key={notif.id} 
                  onClick={() => handleNotificationClick(notif)}
                  className="p-4 border-b border-border/50 hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <div className="font-medium text-sm text-white">{notif.title}</div>
                  <div className="text-xs text-gray-400 mt-1 line-clamp-2">
                    {notif.messageCount > 1 ? `${notif.messageCount} messages. ${notif.body}` : notif.body}
                  </div>
                </li>
              ))
            )}
          </ul>
          
          <div className="p-2 border-t border-border bg-background/50 text-center">
             {/* Uses Link instead of <a> to prevent full page reload */}
             <Link 
               to="/notifications" 
               onClick={() => setIsOpen(false)}
               className="text-xs text-primary hover:text-primary/80 transition-colors block w-full py-1"
             >
               View all history
             </Link>
          </div>
        </div>
      )}
    </div>
  );
}
