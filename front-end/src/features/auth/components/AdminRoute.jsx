import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks/useAuth";

export default function AdminRoute() {
  const { isLoading, user } = useAuth();
  if (isLoading) return <div>Loading...</div>;
  if (user?.role !== "admin") return <Navigate to="/data" replace />;
  return <Outlet />;
}