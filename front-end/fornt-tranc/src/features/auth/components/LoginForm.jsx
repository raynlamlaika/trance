import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";

export default function LoginForm()
{
    const { setUserRole } = useAuth();
    const navigate = useNavigate();

    const handleLogin = (role) =>
    {
        setUserRole(role);
        navigate("/dashboard");
        toast.success(`Logged in as ${role === "admin" ? "Administrator" : "Member"}`);
    };
    return (
        <div className="w-full max-w-sm bg-surface border border-border rounded-xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-2 text-center">Join the lending pool</h2>
            <p className="text-sm text-gray-400 mb-8 text-center">Sign-in, <span className="text-red-400 underline cursor-pointer hover:text-red-300 transition-colors">or don't have an account yet?</span></p>
      
            <div className="flex flex-col gap-4">
                <button 
                    onClick={() => handleLogin("member")}
                        className="w-full bg-primary text-white py-2.5 rounded-lg hover:bg-blue-600 transition font-medium"
                >
                    Sign in as Member
                </button>
                <button 
                    onClick={() => handleLogin("admin")}
                        className="w-full bg-surface text-gray-300 border border-border py-2.5 rounded-lg hover:text-white transition font-medium"
                >
                    Sign in as Admin
                </button>
            </div>
        </div>
    );
}