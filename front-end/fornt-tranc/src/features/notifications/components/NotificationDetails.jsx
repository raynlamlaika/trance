import { useState } from "react";
import { Bell, CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom"; 
import { useWebSocketContext } from "@/features/notifications/hooks/useWebSocket";
import { useAuth } from "@/features/auth/hooks/useAuth";

export const NOTIF_API_URL = import.meta.env.VITE_M5_API_URL || "http://localhost:3001";


export default function NotificationDetails() {
  const { notifications, setNotifications } = useWebSocketContext();
  const { auth } = useAuth();

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10; 

  // Pagination Calculations
  const totalItems = notifications.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  
  const currentNotifications = notifications.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const goToNextPage = () => setCurrentPage((p) => Math.min(p + 1, totalPages));
  const goToPrevPage = () => setCurrentPage((p) => Math.max(p - 1, 1));

  const handleMarkAllAsRead = async () => {
    // Optimistic UI Update: Instantly update React state so the blue dots disappear
    setNotifications((prev) => 
      prev.map(notif => ({
        ...notif,
        readAt: notif.readAt || new Date().toISOString()
      }))
    );

    // Send the request to the database
    if (auth?.accessToken) {
      try {
        await fetch(`${NOTIF_API_URL}/api/notification/read-all`, {
          method: "PATCH", 
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${auth.accessToken}`
          },
          body: JSON.stringify({}) // THE FIX: Satisfies Fastify's strict body parser
        });
      } catch (error) {
        console.error("Failed to update database:", error);
      }
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bell className="text-primary" />
            Notification History
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Review your recent alerts and activity.
          </p>
        </div>
        <button 
          onClick={handleMarkAllAsRead}
          className="text-sm flex items-center gap-1 text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-md border border-border hover:bg-surface"
        >
          <CheckCircle size={16} />
          Mark all as read
        </button>
      </div>

      <div className="bg-surface border border-border rounded-xl overflow-hidden flex flex-col">
        {totalItems === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Bell size={48} className="mx-auto mb-4 opacity-20" />
            <p>You're all caught up!</p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-border">
              {currentNotifications.map((notif) => {
                const NotificationContent = (
                  <div className="p-5 hover:bg-white/5 transition-colors flex gap-4 w-full text-left">
                    <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${notif.readAt ? 'bg-transparent' : 'bg-primary'}`} />
                    <div>
                      <h3 className="text-white font-medium">{notif.title}</h3>
                      <p className="text-gray-400 text-sm mt-1">{notif.body}</p>
                      <span className="text-xs text-gray-500 mt-2 block">
                        {notif.createdAt ? new Date(notif.createdAt).toLocaleString() : 'Just now'}
                      </span>
                    </div>
                  </div>
                );

                return (
                  <li key={notif.id} className="cursor-pointer">
                    {notif.link ? (
                      <Link to={notif.link} className="block w-full">
                        {NotificationContent}
                      </Link>
                    ) : (
                      <div className="block w-full">
                        {NotificationContent}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Pagination Controls */}
            {totalItems > ITEMS_PER_PAGE && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-border bg-background/50">
                <span className="text-sm text-gray-400">
                  Showing <span className="text-white font-medium">{startIndex + 1}</span> to <span className="text-white font-medium">{Math.min(startIndex + ITEMS_PER_PAGE, totalItems)}</span> of <span className="text-white font-medium">{totalItems}</span> results
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={goToPrevPage}
                    disabled={currentPage === 1}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium border border-border rounded-md text-gray-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>
                  <button
                    onClick={goToNextPage}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium border border-border rounded-md text-gray-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}