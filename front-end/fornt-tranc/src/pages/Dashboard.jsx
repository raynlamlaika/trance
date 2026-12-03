import AdminDash from "@/features/dashboard/components/AdmineDash";
import UserDash from "@/features/dashboard/components/UserDash";
import { useAuth } from "@/features/auth/hooks/useAuth";

export default function Dashboard() {
  const { userRole, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="p-8">
      {userRole !== "admin" ? <AdminDash /> : <UserDash />}
      <p className="mt-4 text-sm text-gray-400">
        Welcome back! You have full access to your role features.
      </p>
    </div>
  );
}
