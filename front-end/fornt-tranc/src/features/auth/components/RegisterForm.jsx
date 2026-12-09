import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { z } from "zod"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"
import { toast } from "sonner"
import { AUTH_API_BASE_URL } from "@/lib/api"

const registerSchema = z
  .object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    email: z.string().email("Invalid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Password confirmation is required"),
    role: z.enum(["user", "admin", "moderator", "super_admin"]).default("user"),
    agreed: z.literal(true, {
      errorMap: () => ({ message: "You must accept the policy and terms before registering" }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export function AuthBlock() {
  const handleGoogleLogin = () => {
    window.location.href = `${AUTH_API_BASE_URL}/auth/google`
  }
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
            title="Sign in with Google"
            onClick={handleGoogleLogin}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
          </Button>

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

          <Button
            type="button"
            variant="outline"
            className="h-11 w-11 rounded-xl border-slate-800 bg-slate-900 hover:bg-slate-800 text-white p-0"
            title="Sign in with Apple"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.82 5.07c.56-.69.94-1.65.84-2.61-.83.04-1.84.55-2.43 1.24-.53.61-1 1.58-.88 2.53.93.07 1.88-.47 2.47-1.16z" />
            </svg>
          </Button>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800"></div>
          </div>
          <span className="relative bg-black px-2 text-xs text-slate-500 uppercase">
            Or continue with
          </span>
        </div>

        <div className="space-y-2">
          <Button type="submit" className="w-full bg-white text-black hover:bg-slate-200">
            Register
          </Button>
          <Button type="button" variant="outline" className="w-full border-slate-800 text-white hover:bg-slate-900" onClick={() => window.location.href = "/login"}>
            Sign In
          </Button>
        </div>
      </div>
    </div>
  )
}

export function sendVerificationCode(email) {
  return fetch(`${AUTH_API_BASE_URL}/auth/send-verification-code`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ email }),
  })
  .then((res) => res.json())
  .then((data) => {
    if (!data.success) {
      throw new Error(data.message || "Failed to send verification code");
    }
    console.log("Verification code sent successfully:", data);
    return data.verificationToken;
  });
}

export default function RegisterPage() {
  const { setAuth, setUserRole } = useAuth();
  const [verificationCode, setVerificationCode] = useState("");
  const [showVerification, setShowVerification] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
    agreed: false,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    const result = registerSchema.safeParse(formData);
    if (!result.success) {
      setTermsError(!formData.agreed);
      toast.error(result.error.issues[0]?.message || "Please check your form");
      return;
    }
    setTermsError(false);

    try {
      const res = await fetch(`${AUTH_API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          username: result.data.username,
          email: result.data.email,
          password: result.data.password,
          role: result.data.role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setAuth({ user: data.user, accessToken: data.accessToken });
      setUserRole(data.user?.role || "user");
      toast.success("Account created. Check your email for the verification code.");
      setShowVerification(true); // separate step
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleVerifyEmail = async () => {
    if (!verificationCode.trim()) {
      toast.error("Please enter the verification code");
      return;
    }

    try {
      const res = await fetch(`${AUTH_API_BASE_URL}/auth/verify-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: formData.email,
          code: verificationCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Verification failed");
      }

      toast.success("Email verified successfully");
      navigate("/data");
    } catch (error) {
      console.error("Verification failed:", error);
      toast.error(error.message || "Verification failed. Please try again.");
    }
  };

  if (showVerification) {
    return (
      <div className="grid w-full place-items-center">
        <div className="w-full max-w-md shadow-lg rounded-2xl border border-slate-800 bg-black p-6 flex flex-col space-y-6">
          <div className="space-y-1 text-center">
            <h2 className="text-2xl font-bold text-white">Verify your email</h2>
            <p className="text-sm text-slate-400">Code sent to {formData.email}</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="verificationCode" className="text-slate-300">Verification Code</Label>
              <Input
                id="verificationCode"
                name="verificationCode"
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="Enter 6-digit code"
                className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Button type="button" onClick={handleVerifyEmail} className="w-full bg-white text-black hover:bg-slate-200">
              Verify email
            </Button>
            <Button type="button" onClick={() => setShowVerification(false)} variant="outline" className="w-full border-slate-800 text-white hover:bg-slate-900">
              Back
            </Button>
            <Button type="button" onClick={() => navigate("/data", { replace: true })} variant="ghost" className="w-full text-slate-400 hover:text-white">
              Skip verification and go to Data
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid w-full place-items-center">
      <form onSubmit={handleRegister} className="w-full max-w-md shadow-lg rounded-2xl border border-slate-800 bg-black p-6 flex flex-col space-y-6">
        <div className="space-y-1 text-center">
          <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
          <p className="text-sm text-slate-400">Please sign in to your account</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-slate-300">Username</Label>
            <Input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder="alexxx123"
              className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
            />
          </div>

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

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-slate-300">Confirm Password</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-start gap-2">
            <input
              id="agreed"
              name="agreed"
              type="checkbox"
              checked={formData.agreed}
              onChange={(event) => {
                const agreed = event.target.checked;
                setFormData((previous) => ({ ...previous, agreed }));
                if (agreed) setTermsError(false);
              }}
              aria-required="true"
              aria-invalid={termsError}
              aria-describedby={termsError ? "terms-agreement-error" : undefined}
              className="mt-0.5 size-4 accent-primary"
            />
            <Label htmlFor="agreed" className="font-normal leading-snug">
              I agree to the policy and terms
            </Label>
          </div>
          {termsError && (
            <p id="terms-agreement-error" role="alert" className="text-xs text-red-400">
              You must accept the policy and terms before registering.
            </p>
          )}
        </div>

        <AuthBlock />
      </form>
    </div>
  )
}
