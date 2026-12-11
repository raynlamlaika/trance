import AdminDash from "@/features/dashboard/components/AdmineDash";
import UserDash from "@/features/dashboard/components/UserDash";
import { useAuth } from "@/features/auth/hooks/useAuth";

export default function Data() {
  const { userRole, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-white">Data</h1>
      <div className="w-full min-w-0">
        {userRole === "admin" ? <AdminDash /> : <UserDash />}
      </div>
    </div>
  );
}
