import { Outlet, useMatch } from "react-router-dom";
import { useState } from "react";
import { Toaster } from "sonner";
import { Menu } from "lucide-react";
import AppSidebar from "@/components/AppSidebar";
import MicroLendBrand from "@/components/MicroLendBrand";
import Notification from "@/features/notifications/components/Notifications";
import { useAuth } from "@/features/auth/hooks/useAuth";
import SiteFooter from "@/components/SiteFooter";

export default function GlobalLayout() {
  const { isAuthenticated, userRole } = useAuth();
  const isCirclesPage = useMatch("/circles/*") !== null;
  const isSocialPage = useMatch("/social/*") !== null;
  const fillContentHeight = isCirclesPage || isSocialPage;
  const showNotifications = isAuthenticated && userRole !== "visitor";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      
      <AppSidebar 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
        
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface p-4 md:h-16 md:justify-end md:px-6 md:py-0">
          <div className="flex min-w-0 items-center gap-4 md:hidden">
            <button
              type="button"
              aria-label="Open sidebar"
              aria-expanded={isSidebarOpen}
              onClick={() => setIsSidebarOpen(true)}
              className="shrink-0 text-gray-400 hover:text-white"
            >
              <Menu size={24} />
            </button>
            <MicroLendBrand />
          </div>
          {showNotifications && <Notification />}
        </header>
        {/* Scrollable Page Content */}
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className={`flex flex-col ${fillContentHeight ? "h-full" : "min-h-full"}`}>
            <div className={`min-w-0 flex-1 ${fillContentHeight ? "flex min-h-0 flex-col overflow-hidden" : "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"}`}>
              <Outlet />
            </div>
            <SiteFooter />
          </div>
        </div>

      </main>
      <Toaster position="top-right" theme="dark" richColors />
    </div>
  );
}
