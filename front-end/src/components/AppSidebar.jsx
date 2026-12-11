import { useState } from "react";
import { Link, matchPath, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { 
  LayoutDashboard, Wallet, PiggyBank, CreditCard, Bell, BarChart, 
  User, House, LogOut, ChevronLeft, ShieldAlert, Users, Settings, Clock, X
} from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { AUTH_API_BASE_URL } from "@/lib/api";
import MicroLendBrand from "./MicroLendBrand";

const memberNavItems = [
  { name: "Data", path: "/data", icon: BarChart },
  { name: "Wallet", path: "/wallet", icon: Wallet },
  { name: "Friends", path: "/friends", icon: Users },
  { name: "Pool", path: "/pool", icon: PiggyBank },
  { name: "Loans", path: "/loans", icon: CreditCard },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Trust Circles", path: "/circles", icon: Users, matchChildren: true },
];

const visitorNavItems = [{ name: "Overview", path: "/", icon: House }, ...memberNavItems];

const adminNavItems = [
  { name: "Data", path: "/data", icon: BarChart },
  { name: "Manage Pool", path: "/adminpool/summary", icon: ShieldAlert },
  { name: "Manage Users", path: "/admin/users", icon: Users },
  { name: "Loan Policies", path: "/admin/policies", icon: Settings },
  { name: "Demo Clock", path: "/admin/time", icon: Clock },
  { name: "Notifications", path: "/notifications", icon: Bell },

];

export default function AppSidebar({ isOpen, setIsOpen }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userRole, accessToken, logoutLocal } = useAuth();

  const isVisitor = userRole === "visitor";
  const navItems = isVisitor ? visitorNavItems : userRole === "admin" ? adminNavItems : memberNavItems;
  const sidebarAction = isCollapsed ? "Expand sidebar" : "Collapse sidebar";
  const sidebarInset = isCollapsed ? "px-4 md:px-2" : "px-4";

  const handleLinkClick = (e, path) => {
    if (isVisitor && path !== "/") {
      e.preventDefault();
      toast.error("Access Restricted", {
        description: "Please sign in or sign up to access this page.",
      });
    }
    setIsOpen(false);
  };

  const handleLogout = async () => {
    try {
      const response = await fetch(`${AUTH_API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Logout request failed");
      }

      logoutLocal();
      navigate("/");
      toast.info("Logged out.");
    } catch {
      toast.error("Logout failed. Please try again.");
    } finally {
      setIsOpen(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 bg-surface border-r border-border flex flex-col justify-between overflow-hidden motion-safe:transition-transform motion-safe:duration-300 ease-in-out md:relative md:translate-x-0 motion-safe:md:transition-[width] ${isCollapsed ? "md:w-16" : ""} ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className={`relative flex h-16 shrink-0 items-center justify-between ${sidebarInset}`}>
          <div className={`-ml-0.5 min-w-0 ${isCollapsed ? "md:absolute md:left-1/2 md:ml-0 md:flex md:-translate-x-1/2" : ""}`}>
            <MicroLendBrand collapsed={isCollapsed} />
          </div>
          <div className={`flex shrink-0 items-center ${isCollapsed ? "md:absolute md:inset-y-0 md:right-0" : ""}`}>
            <button type="button" className="md:hidden text-gray-400 hover:text-white" onClick={() => setIsOpen(false)} aria-label="Close sidebar">
              <X size={20} />
            </button>
            <button
              type="button"
              aria-label={sidebarAction}
              aria-expanded={!isCollapsed}
              aria-controls="sidebar-navigation"
              title={sidebarAction}
              className={`hidden h-8 shrink-0 items-center justify-center rounded-md text-muted-foreground/60 transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary md:inline-flex ${isCollapsed ? "w-5" : "w-6"}`}
              onClick={() => setIsCollapsed((collapsed) => !collapsed)}
            >
              <ChevronLeft size={14} strokeWidth={1.5} aria-hidden="true" className={`motion-safe:transition-transform motion-safe:duration-300 ${isCollapsed ? "translate-x-0.5 rotate-180" : ""}`} />
            </button>
          </div>
        </div>

        <nav id="sidebar-navigation" aria-label="Main navigation" className={`flex-1 pb-4 pt-1 space-y-1 overflow-x-hidden overflow-y-auto motion-safe:transition-[padding] motion-safe:duration-300 ${sidebarInset} ${isCollapsed ? "md:[scrollbar-width:none] md:[&::-webkit-scrollbar]:hidden" : ""}`}>
          {navItems.map((item) => {
            const isOverview = item.path === "/";
            const isRestricted = isVisitor && !isOverview;
            const matchesPath = item.matchChildren
              ? Boolean(matchPath({ path: item.path, end: false }, location.pathname))
              : location.pathname === item.path;
            const isActive = !isRestricted && matchesPath;
            return (
              <Link
                key={item.name}
                to={item.path}
                title={isCollapsed ? item.name : undefined}
                aria-current={isActive ? "page" : undefined}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`flex items-center gap-3 overflow-hidden px-4 py-3 rounded-lg text-sm font-medium motion-safe:transition-[color,background-color,border-color,padding] motion-safe:duration-300 ${
                  isOverview
                    ? "bg-blue-600 text-white hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    : isActive
                    ? "bg-primary/10 text-primary border border-primary/20" 
                    : "text-gray-400 hover:text-white hover:bg-background"
                } ${isRestricted ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${isCollapsed ? "md:px-3.5" : ""}`}
              >
                <item.icon size={18} className="shrink-0" aria-hidden="true" />
                <span className={`whitespace-nowrap motion-safe:transition-opacity motion-safe:duration-200 ${isCollapsed ? "md:opacity-0" : ""}`}>{item.name}</span>
              </Link>
            );
          })}
        </nav>

              <div className={`p-4 border-t border-border shrink-0 ${isCollapsed ? "md:px-2" : ""}`}>
                  <div className={`flex items-center justify-between px-2 ${isCollapsed ? "md:flex-col md:gap-3 md:px-0" : ""}`}>
                    <div className="flex items-center gap-3">
                      <button
                  type="button"
                  aria-label="Profile"
                  title="Profile"
                  onClick={() => {
                    setIsOpen(false);
                    navigate("/profile");
                  }}
                  
                >
                      <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                        <User size={18} />
                      </div>
                </button>
                <div className={`flex flex-col ${isCollapsed ? "md:hidden" : ""}`}>
                  <span className="text-sm font-medium text-white capitalize">
                    {user?.username ?? "Guest"}
                  </span>
                  {!isVisitor && user?.role && (
                    <span className="text-xs text-gray-500">{user.role}</span>
                  )}
                </div>
              </div>
              
              {!isVisitor && (
                <button onClick={handleLogout} className="text-gray-500 hover:text-white transition-colors" title="Logout">
                  <LogOut size={18} />
                </button>
              )}
            </div>

        </div>
      </aside>
    </>
  );
}
