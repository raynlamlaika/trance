import { Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import { Toaster } from "sonner";
import { Menu } from "lucide-react";
import AppSidebar from "@/components/AppSidebar";
import Notification from "@/features/notifications/components/Notifications";
import { useAuth } from "@/features/auth/hooks/useAuth";

export default function GlobalLayout() {
  const { isAuthenticated, userRole } = useAuth();
  const { pathname } = useLocation();
  const hideScrollbar = pathname === "/" || /^\/(data|circles)(\/|$)/.test(pathname);
  const showNotifications = isAuthenticated && userRole !== "visitor";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      
      <AppSidebar 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
        
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-surface shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button 
                onClick={() => setIsSidebarOpen(true)} 
                className="text-gray-400 hover:text-white mr-4"
              >
                <Menu size={24} />
              </button>
              <h1 className="text-lg font-bold text-white tracking-wider">
                <span className="text-primary">Micro</span>Lend
              </h1>
            </div>
            <Notification />
          </div>
          
          {showNotifications && <Notification />}
        </header>

        {/* Desktop Header (hidden on mobile) */}
                {/* Desktop Header (hidden on mobile) */}

        {/* Desktop Header (hidden on mobile) */}
        {/* Removed the fixed h-[73px] and changed p-6 to match the sidebar's border box */}
       {/* Desktop Header (hidden on mobile) */}
        {/* Set fixed height h-16 and adjusted padding to py-0 px-6 to center items vertically */}
       {/* Desktop Header (hidden on mobile) */}
        {/* Set fixed height h-16 and adjusted padding to py-0 px-6 to center items vertically */}
        <header className="hidden md:flex items-center justify-end px-6 h-16 border-b border-border bg-surface shrink-0">
          
          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            {showNotifications && <Notification />}
            
            {/* Removed the user avatar completely */}
          </div>
          
        </header>
        {/* Scrollable Page Content */}
        <div className={`flex-1 overflow-y-auto ${hideScrollbar ? "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : ""}`}>
          <Outlet />
        </div>

      </main>
      <Toaster position="top-right" theme="dark" richColors />
    </div>
  );
}
