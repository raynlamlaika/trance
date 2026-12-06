import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { 
  LayoutDashboard, Wallet, PiggyBank, CreditCard, Bell, BarChart, 
  User, LogIn, LogOut, PanelLeftClose, PanelLeftOpen, ShieldAlert, Users, Settings, Clock, X
} from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { AUTH_API_BASE_URL } from "@/lib/api";

const memberNavItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Wallet", path: "/wallet", icon: Wallet },
  { name: "Friends", path: "/friends", icon: Users },
  { name: "Pool", path: "/pool", icon: PiggyBank },
  { name: "Loans", path: "/loans", icon: CreditCard },
  { name: "Analytics", path: "/analytics", icon: BarChart },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Trust Circles", path: "/circles", icon: Users},
];

const adminNavItems = [
  { name: "System Status", path: "/dashboard", icon: LayoutDashboard },
  { name: "Manage Pool", path: "/adminpool/sammury", icon: ShieldAlert },
  { name: "Manage Users", path: "/admin/users", icon: Users },
  { name: "Loan Policies", path: "/admin/policies", icon: Settings },
  { name: "Demo Clock", path: "/admin/time", icon: Clock },
  { name: "System Analytics", path: "/analytics", icon: BarChart },
  { name: "Notifications", path: "/notifications", icon: Bell },

];

export default function AppSidebar({ isOpen, setIsOpen }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { userRole, accessToken, logoutLocal } = useAuth();

  const isVisitor = userRole === "visitor";
  const navItems = userRole === "admin" ? adminNavItems : memberNavItems;
  const sidebarAction = isCollapsed ? "Expand sidebar" : "Collapse sidebar";
  const SidebarIcon = isCollapsed ? PanelLeftOpen : PanelLeftClose;

  const handleLinkClick = (e, path) => {
    if (isVisitor) {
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
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 bg-surface border-r border-border flex flex-col justify-between transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isCollapsed ? "md:w-16" : ""} ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col shrink-0">
          {/* Changed padding and added h-16 to perfectly match the GlobalLayout header */}
          <div className={`px-6 h-16 border-b border-border flex items-center justify-between ${isCollapsed ? "md:justify-center md:px-0" : ""}`}>
            <h1 className={`text-xl font-bold text-white tracking-wider ${isCollapsed ? "md:hidden" : ""}`}>
              <span className="text-primary">Micro</span>Lend
            </h1>
            <button
              type="button"
              aria-label={sidebarAction}
              aria-expanded={!isCollapsed}
              aria-controls="sidebar-navigation"
              title={sidebarAction}
              className="hidden size-8 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-background hover:text-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary md:inline-flex"
              onClick={() => setIsCollapsed((collapsed) => !collapsed)}
            >
              <SidebarIcon size={14} aria-hidden="true" />
            </button>
            <button className="md:hidden text-gray-400 hover:text-white" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>
          
          {isVisitor && (
            <div className={`px-4 pt-6 ${isCollapsed ? "md:px-2" : ""}`}>
              <div className={`bg-background p-4 rounded-lg border border-border flex flex-col gap-3 ${isCollapsed ? "md:border-0 md:bg-transparent md:p-0" : ""}`}>
                <p className={`text-sm text-gray-400 ${isCollapsed ? "md:hidden" : ""}`}>Join the lending pool</p>
                <button 
                  type="button"
                  aria-label="Sign in"
                  title="Sign in"
                  onClick={() => {
                    setIsOpen(false);
                    navigate("/login");
                  }}
                  className="flex w-full items-center justify-center bg-primary text-white text-sm py-2.5 rounded hover:bg-blue-600 transition font-medium"
                >
                  <span className={isCollapsed ? "md:sr-only" : ""}>Sign In</span>
                  {isCollapsed && <LogIn size={18} className="hidden md:block" aria-hidden="true" />}
                </button>
              </div>
            </div>
          )}
        </div>

        <nav id="sidebar-navigation" aria-label="Main navigation" className={`flex-1 p-4 space-y-1 overflow-y-auto mt-2 ${isCollapsed ? "md:px-2 md:[scrollbar-width:none] md:[&::-webkit-scrollbar]:hidden" : ""}`}>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                title={isCollapsed ? item.name : undefined}
                aria-current={isActive && !isVisitor ? "page" : undefined}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive && !isVisitor
                    ? "bg-primary/10 text-primary border border-primary/20" 
                    : "text-gray-400 hover:text-white hover:bg-background"
                } ${isVisitor ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${isCollapsed ? "md:justify-center md:gap-0 md:px-0" : ""}`}
              >
                <item.icon size={18} className="shrink-0" aria-hidden="true" />
                <span className={isCollapsed ? "md:sr-only" : ""}>{item.name}</span>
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
                  <span className="text-sm font-medium text-white capitalize">{userRole}</span>
                  {!isVisitor && <span className="text-xs text-gray-500">Settings</span>}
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
