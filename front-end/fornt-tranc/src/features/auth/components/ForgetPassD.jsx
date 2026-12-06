import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AUTH_API_BASE_URL } from "@/lib/api"

export default function ForgetPassD() {
  const [state, setState] = useState({ email: "" });

  async function handlerFP(e) {
    e.preventDefault();

    try {
      const response = await fetch(`https://${window.location.host}/auth/password/forgot`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: state.email.trim().toLowerCase() }),
      });
        const data = await response.json();
        console.log("status:", response.status, data);
      if (!response.ok) {
        throw new Error("Failed to send password reset request");
      }

      console.log("Password reset request sent successfully");
    } catch (error) {
      console.error("Error sending password reset request:", error);
    }
  }

  return (
    <div className="flex items-center justify-center h-full p-8">
      <Card>
        <CardHeader className="bg-slate-800 border-slate-700 p-4 m-4 rounded-t-lg">
          <CardTitle className="text-center text-2xl font-bold text-white">
            Forgot Password
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form className="space-y-4" onSubmit={handlerFP}>
            <div className="space-y-2">
              <label htmlFor="email" className="text-slate-300">Email</label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Mail@gmail.com"
                className="bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
                value={state.email}
                onChange={(e) => setState({ ...state, email: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
              Reset Password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}