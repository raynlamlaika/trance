import { useMemo, useState } from "react";
import { Bell, CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom"; 
import { useWebSocketContext } from "@/features/notifications/hooks/useWebSocket";
import { groupNotifications } from "../groupNotifications";
import NotificationReadButton from "./NotificationReadButton";

export default function NotificationDetails() {
  const { notificationHistory, loadMoreNotifications, hasMoreNotifications, isLoadingNotifications, notificationHistoryError } = useWebSocketContext();
  const groupedHistory = useMemo(() => groupNotifications(notificationHistory), [notificationHistory]);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10; 

  // Pagination Calculations
  const totalItems = groupedHistory.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const visiblePage = Math.min(currentPage, totalPages);
  const startIndex = (visiblePage - 1) * ITEMS_PER_PAGE;
  
  const currentNotifications = groupedHistory.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const loadOlder = async () => {
    if (await loadMoreNotifications() && visiblePage === totalPages) {
      const firstOlderPage = Math.floor(totalItems / ITEMS_PER_PAGE) + 1;
      setCurrentPage((page) => page === currentPage ? firstOlderPage : page);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bell className="text-primary" />
            Notification History
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Review your recent alerts and activity.
          </p>
        </div>
        <NotificationReadButton className="text-sm flex items-center gap-1 text-gray-400 hover:text-white px-3 py-1.5 border border-border hover:bg-surface">
          <CheckCircle size={16} aria-hidden="true" />
        </NotificationReadButton>
      </div>

      <div className="bg-surface border border-border rounded-xl overflow-hidden flex flex-col">
        {totalItems === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Bell size={48} className="mx-auto mb-4 opacity-20" />
            {isLoadingNotifications ? (
              <p role="status">Loading notifications…</p>
            ) : !notificationHistoryError && (
              <p>You're all caught up!</p>
            )}
          </div>
        ) : (
          <>
            <ul className="divide-y divide-border">
              {currentNotifications.map((notif) => {
                const NotificationContent = (
                  <div className="hover:bg-white/5 transition-colors flex gap-4 w-full text-left">
                    <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${notif.readAt ? 'bg-transparent' : 'bg-primary'}`} />
                    <div>
                      <h3 className="text-white font-medium">{notif.title}</h3>
                      <p className="text-gray-400 text-sm mt-1">
                        {notif.messageCount > 1 ? `${notif.messageCount} messages. ${notif.body}` : notif.body}
                      </p>
                      <span className="text-xs text-gray-500 mt-2 block">
                        {notif.createdAt ? new Date(notif.createdAt).toLocaleString() : 'Just now'}
                      </span>
                    </div>
                  </div>
                );

                return (
                  <li key={notif.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4">
                    {notif.link ? (
                      <Link to={notif.link} className="block min-w-0 flex-1 basis-full sm:basis-0">
                        {NotificationContent}
                      </Link>
                    ) : (
                      <div className="min-w-0 flex-1 basis-full sm:basis-0">
                        {NotificationContent}
                      </div>
                    )}
                    <NotificationReadButton notification={notif} className="px-2 py-1 text-xs text-gray-400 hover:bg-white/10 hover:text-white" />
                  </li>
                );
              })}
            </ul>

            {/* Pagination Controls */}
            {totalItems > ITEMS_PER_PAGE && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-t border-border bg-background/50">
                <span className="text-sm text-gray-400">
                  Showing <span className="text-white font-medium">{startIndex + 1}</span> to <span className="text-white font-medium">{Math.min(startIndex + ITEMS_PER_PAGE, totalItems)}</span> of <span className="text-white font-medium">{totalItems}</span> loaded
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(visiblePage - 1)}
                    disabled={visiblePage === 1}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium border border-border rounded-md text-gray-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(visiblePage + 1)}
                    disabled={visiblePage === totalPages}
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
        {((hasMoreNotifications && visiblePage === totalPages) || notificationHistoryError) && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4">
            {notificationHistoryError && <p role="alert" className="text-sm text-red-400">{notificationHistoryError}</p>}
            <button
              type="button"
              disabled={isLoadingNotifications}
              onClick={loadOlder}
              className="rounded-md border border-border px-3 py-1.5 text-sm text-gray-300 hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              {isLoadingNotifications ? "Loading…" : notificationHistoryError ? "Retry loading notifications" : "Load older notifications"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
