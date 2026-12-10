import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"
import { useAuth } from "../hooks/useAuth"
import { AUTH_API_BASE_URL } from "@/lib/api"


const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

export function AuthBlock({ onCreateAccount, onSignIn }) {

  const handleGithubLogin = () => {
    window.location.href = `${AUTH_API_BASE_URL}/auth/github`
  }
  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div className="space-y-4 w-full">
        <div className="flex flex-row justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-11 rounded-xl border-slate-800 bg-slate-900 hover:bg-slate-800 text-white p-0"
            title="Sign in with GitHub"
            aria-label="Sign in with GitHub"
            onClick={handleGithubLogin}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </Button>

        </div>

        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800" />
          </div>
          <span className="relative bg-black px-2 text-xs text-slate-500 uppercase">
            Or continue with
          </span>
        </div>

        <div className="space-y-2">
          <Button
            type="button"
            className="w-full bg-white text-black hover:bg-slate-200"
            onClick={onSignIn}
          >
            Sign In
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full border-slate-800 text-white hover:bg-slate-900"
            onClick={onCreateAccount}
          >
            Create an Account
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  const { setAuth, setUserRole } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })

  useEffect(() => {
    const oauthResult = new URLSearchParams(window.location.search).get("oauth");
    if (oauthResult === "github_failed") {
      toast.error("GitHub sign-in was not completed. Please try again.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleLogin = async (event) => {
    event.preventDefault();

    const result = loginSchema.safeParse(formData);
    if (!result.success) {
      toast.error(result.error.issues[0]?.message || "Please check your form");
      return;
    }

    try {
      const res = await fetch(`${AUTH_API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(result.data),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login failed");
      }

      const user = data.user ?? {
        email: result.data.email,
        role: "user",
      };

      setAuth({
        user,
        accessToken: data.accessToken ?? null,
        refreshToken: data.refreshToken ?? null,
      });

      setUserRole(user.role ?? "user");

      toast.success("Login successful!");
      navigate("/data");
    } catch (error) {
      console.error("Login failed:", error);
      toast.error(error.message || "Login failed. Please try again.");
    }
  }

  return (
    <div className="grid w-full place-items-center">
      <div className="w-full max-w-md shadow-lg rounded-2xl border border-slate-800 bg-black p-6 flex flex-col space-y-6">
        <div className="space-y-1 text-center">
          <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
          <p className="text-sm text-slate-400">Please sign in to your account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-300">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="m@example.com"
              className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-300">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
            />
          </div>

          <AuthBlock
            onCreateAccount={() => navigate("/register")}
            onSignIn={handleLogin}
          />
        </form>
      </div>
    </div>
  )
}
