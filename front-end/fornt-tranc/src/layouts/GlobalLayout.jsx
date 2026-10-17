import { Outlet } from "react-router-dom";
import { useState } from "react";
import { Toaster } from "sonner";
import { Menu } from "lucide-react";
import AppSidebar from "@/components/AppSidebar";
import Notification from "@/features/notifications/components/Notifications";
import { useAuth } from "@/features/auth/hooks/useAuth"; 

export default function GlobalLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth(); 

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      
      <AppSidebar 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
        
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-surface shrink-0">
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
          
          {/* Always render during testing */}
          <Notification />
        </header>

        {/* Desktop Header (hidden on mobile) */}
        <header className="hidden md:flex items-center justify-end p-4 border-b border-border bg-surface shrink-0 h-[73px]">
          
          <div className="flex items-center gap-4">
            {/* Always render during testing */}
            <Notification />
            
            {/* Dynamic User Avatar - uses "?" to prevent crashes if user is null */}
            <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary flex items-center justify-center text-primary font-bold text-xs uppercase">
              {user?.username ? user.username.charAt(0) : "U"}
            </div>
          </div>
          
        </header>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>

      </main>
      <Toaster position="top-right" theme="dark" richColors />
    </div>
  );
}