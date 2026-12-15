import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { TRUSTCIRCLE_API_BASE_URL } from "@/lib/config";

const CODE_LENGTH = 8;

// same alphabet as the backend generator: no 0, O, 1, I, L
const INVALID_CHARS = /[^A-HJ-KM-NP-Z2-9]/g;

export default function JoinCircle() {
  const { accessToken } = useAuth();
  const tokenA = accessToken || "";
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", message }

  if (!tokenA) {
    return (
      <p role="alert" className="mx-auto mt-16 w-full max-w-md text-center text-sm text-muted-foreground">
        Please sign in first to request to join a circle.
      </p>
    );
  }

  const handleChange = (e) => {
    const cleaned = e.target.value
      .toUpperCase()
      .replace(INVALID_CHARS, "")
      .slice(0, CODE_LENGTH);
    setCode(cleaned);
    setStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (code.length !== CODE_LENGTH) {
      setStatus({ type: "error", message: `The code has ${CODE_LENGTH} characters.` });
      return;
    }

    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch(`${TRUSTCIRCLE_API_BASE_URL}/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenA}`,
        },
        body: JSON.stringify({ joinCode: code }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.message || "Could not join this circle");
      }

      setStatus({ type: "success", message: "Your request to join is pending approval from the circle creator." });
      setCode("");
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-16 w-full max-w-md ">
      <Card className="p-4 m-8">
        <CardHeader>
          <CardTitle 
            className="text-lg font-semibold p-4"
          >Join a circle</CardTitle>
          <CardDescription
            className="text-lg font-semibold p-4"
          >
            Enter the {CODE_LENGTH}-character code you received from the circle creator.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="joinCode" className="text-sm font-medium">
                Join code
              </label>
              <Input
                id="joinCode"
                value={code}
                onChange={handleChange}
                placeholder="ABCD2345"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className="text-center font-mono text-lg uppercase tracking-[0.3em]"
              />
              <p className="text-xs text-muted-foreground">
                {code.length}/{CODE_LENGTH} characters
              </p>
            </div>

            {status && (
              <div
                role="alert"
                className={
                  status.type === "success"
                    ? "rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
                    : "rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
                }
              >
                {status.message}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={loading || code.length !== CODE_LENGTH}
            >
              {loading ? "Joining..." : "Join circle"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}