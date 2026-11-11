import AdminDash from "@/features/dashboard/components/AdmineDash";
import UserDash from "@/features/dashboard/components/UserDash";
import { useAuth } from "@/features/auth/hooks/useAuth";

export default function Dashboard({role})
{
    const { userRole } = useAuth();
    return(
        <div className="p-8">
            {userRole == "admin" ? <AdminDash /> : <UserDash />}
            <p className="text-gray-400">Welcome back! you have full access now to your role features.</p>
        </div>
    );
}