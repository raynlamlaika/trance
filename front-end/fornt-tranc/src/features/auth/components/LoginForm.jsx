import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import { useState } from "react";
import { z } from "zod";

const registerSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    email: z.string().email("Invalid email"),
    password: z.string().min(8, "Password must be at least 8 characters")
});

const loginSchema = z.object({
    email: z.string().email("Invalid email"),
    password: z.string().min(8, "Password must be at least 8 characters")
});

function GoogleHandler(){};

export default function LoginForm()
{
    const { setUserRole, setAuth } = useAuth();
    const navigate = useNavigate();
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [page, setPage] = useState("login");
        


    const handleRegister = async (role, email, password, username) => {
        const form = { email, password, username };
        const result = registerSchema.safeParse(form);
        if (!result.success) {
            console.log(result.error.issues);
            return;
        }

        try {
            const res = await fetch("http://127.0.0.1:3000/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(result.data)
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Registration failed");
            }

            setAuth({
                user: data.user,
                accessToken: data.accessToken,
                refreshToken: data.refreshToken
            });

            setUserRole("member");
            console.log("Registration successful:", data);
            console.log("User role set to:", role);
            console.log("Access Token:", data.accessToken);
            console.log("Refresh Token:", data.refreshToken);
            toast.success("Registration successful!");
            navigate("/dashboard");
        }
        catch (error) {
            console.error("Registration failed:", error);
            console.error("Error name:", error.name);
            console.error("Error message:", error.message);
            toast.error("Registration failed. Please try again.");
        }
    };
    // };
    // const handleLogin = (role, email, password) => {
    //     // Handle login logic here
    // }
    const handleLogin = async (role, email, password) =>
    {
        const form = { email, password };
        const result = loginSchema.safeParse(form);
        if (!result.success) {
            console.log(result.error.issues);
            return;
        }

        try {
            const res = await fetch("http://127.0.0.1:3000/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(result.data)
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Login failed");
            }
            setAuth({
                user: data.user,
                accessToken: data.accessToken,
                refreshToken: data.refreshToken
            });
            setUserRole(role);
            toast.success("Login successful!");
            navigate("/dashboard");
        } catch (error) {
            console.error("Login failed:", error);
            toast.error("Login failed. Please try again.");
        }
    };
    return (
        <div className="w-full max-w-sm bg-surface border border-border rounded-xl p-8 shadow-lg">
            



            <h2 className="text-2xl font-bold text-white mb-2 text-center">Join the lending pool</h2>
            <p className="text-sm text-gray-400 mb-8 text-center">Sign-in, <span className="text-red-400 underline cursor-pointer hover:text-red-300 transition-colors">or don't have an account yet?</span></p>
                <div>

                {page === "login" ? (
                    <div className="flex flex-col gap-4">

                        <input
                            className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
                            type="email"
                            placeholder="email@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        <input
                            className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <button className="w-full bg-primary text-white py-2.5 rounded-lg"
                            onClick={() => handleLogin("member", email, password)}
                        >
                            Sign in
                        </button>
                    
                        <button
                            onClick={() => setPage("register")}
                            className="w-full bg-surface text-gray-300 border border-border py-2.5 rounded-lg"
                        >
                            Register
                        </button>

                    </div>

                ) : (

                    <div className="flex flex-col gap-4">

                        <input
                            className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Username"
                        />

                        <input
                            className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="email@example.com"
                        />

                        <input
                            className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Password"
                        />

                        <button className="w-full bg-primary text-white py-2.5 rounded-lg"
                            onClick={() => handleRegister("member", email, password, username)}
                        >
                            Register
                        </button>

                        <button
                            onClick={() => setPage("login")}
                            className="w-full bg-surface text-gray-300 border border-border py-2.5 rounded-lg"
                        >
                            Sign in
                        </button>

                    </div>
                )}

            </div>
            <div className="mt-4 text-center text-gray-500 text-sm"> login with   Google  42  GiHub </div>
            <div>
                <button className="mr-3 p-2 bg-surface text-gray-300 border border-border py-2.5 rounded-lg">
                    Google
                </button>
                <button className="mr-3 p-2 bg-surface text-gray-300 border border-border py-2.5 rounded-lg">
                    42
                </button>
                <button className=" mr-3 p-2 bg-surface text-gray-300 border border-border py-2.5 rounded-lg">
                    GiHub
                </button>
                <button className="mr-3 p-2 bg-surface text-gray-300 border border-border py-2.5 rounded-lg"
                    onClick={async () => {
                        try {
                            const res = await fetch("http://127.0.0.1:3000/dashboard", {
                                method: "GET",
                                Headers: {
                                    "Content-Type": "application/json"
                                },
                                credentials: "include"
                            });
                            if (!res.ok) {
                                throw new Error(`HTTP error! status: ${res.status}`);
                            }
                            const data = await res.json();
                            console.log("Backend connection test result:", data);
                            toast.success("Backend connection test successful!");
                        } catch (error) {
                            console.error("Error testing backend connection:", error);
                            toast.error("Backend connection test failed. Please check the console for details.");
                        }
                    }}
                >
                    test backenconnection
                </button>
            </div>
        </div>
 
    );
}



