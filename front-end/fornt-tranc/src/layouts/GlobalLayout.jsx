import { Outlet } from "react-router-dom";
import { useState } from "react";
import { Toaster } from "sonner";
import { Menu } from "lucide-react";
import AppSidebar from "@/components/AppSidebar";

export default function GlobalLayout() {
  // We control the mobile menu state here again
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      
      <AppSidebar 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
        
        {/* Mobile Header */}
        <header className="md:hidden flex items-center p-4 border-b border-border bg-surface shrink-0">
          <button 
            onClick={() => setIsSidebarOpen(true)} 
            className="text-gray-400 hover:text-white mr-4"
          >
            <Menu size={24} />
          </button>
          <h1 className="text-lg font-bold text-white tracking-wider">
            <span className="text-primary">Micro</span>Lend
          </h1>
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