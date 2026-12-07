
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Heatmap } from "./Profile";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AUTH_API_BASE_URL } from "@/lib/api";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { toast } from "sonner";

const CONTRIBUTION_AMOUNTS = [50, 100, 200, 300];
const POOL_API_BASE_URL = import.meta.env.VITE_M2_API_URL || `${window.location.origin}/m2`;

export function getPublicProfile(username) {
  return fetch(
    `${AUTH_API_BASE_URL}/auth/users/${encodeURIComponent(username)}`
  ).then((response) => {
    if (!response.ok) {
      throw new Error("Failed to fetch public profile");
    }
    return response.json();
  });
}

export default function PublicProfile() {
  const { username } = useParams();
  const { accessToken, user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [friendStatus, setFriendStatus] = useState("none");
  const [friendStatusLoading, setFriendStatusLoading] = useState(false);
  const [friendLoading, setFriendLoading] = useState(false);
  const [friendError, setFriendError] = useState(null);
  const [contributionDialogOpen, setContributionDialogOpen] = useState(false);
  const [contributionAmount, setContributionAmount] = useState(null);
  const [contributionLoading, setContributionLoading] = useState(false);
  const [contributionError, setContributionError] = useState(null);
  const isItYou = Boolean(
    user && profile && (
      (user.id != null && profile.id != null && String(user.id) === String(profile.id)) ||
      (user.username && profile.username && user.username.toLowerCase() === profile.username.toLowerCase())
    )
  );

  useEffect(() => {
    let cancelled = false;

    async function fetchProfile() {
      setLoading(true);
      setError(null);

      try {
        const data = await getPublicProfile(username);

        if (cancelled) return;

        setProfile(data);

      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to fetch profile");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [username]);

  useEffect(() => {
    let cancelled = false;

    async function loadFriendStatus() {
      if (!profile || !accessToken || isItYou) {
        setFriendStatus("none");
        setFriendStatusLoading(false);
        return;
      }

      setFriendStatusLoading(true);
      setFriendError(null);

      try {
        const response = await fetch(
          `${AUTH_API_BASE_URL}/auth/friends/status/${profile.id}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`
            },
            credentials: "include",
          }
        );
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.message || "Failed to check friend status.");
        }

        if (!["none", "pending", "accepted"].includes(data.status)) {
          throw new Error("The server returned an invalid friend status.");
        }

        if (!cancelled) setFriendStatus(data.status);
      } catch (err) {
        if (!cancelled) setFriendError(err.message || "Failed to check friend status.");
      } finally {
        if (!cancelled) setFriendStatusLoading(false);
      }
    }

    loadFriendStatus();

    return () => {
      cancelled = true;
    };
  }, [accessToken, isItYou, profile]);

  async function addFriend() {
    if (!profile || friendLoading) return;

    setFriendLoading(true);
    setFriendError(null);

    try {
      if (!accessToken) {
        throw new Error("Sign in to send a friend request.");
      }

      const response = await fetch(
        `${AUTH_API_BASE_URL}/auth/friends/request`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          credentials: "include",
          body: JSON.stringify({
            friendId: profile.id,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to send friend request");
      }

      setFriendStatus("pending");
    } catch (err) {
      setFriendError(err.message);
    } finally {
      setFriendLoading(false);
    }
  }
  async function sendContribution() {
    if (
      !profile ||
      !user ||
      contributionAmount === null ||
      contributionLoading
    ) {
      return;
    }

    setContributionLoading(true);
    setContributionError(null);

    try {
      if (!accessToken) {
        throw new Error("Sign in to send a contribution.");
      }

      const response = await fetch(
        `${POOL_API_BASE_URL.replace(/\/+$/, "")}/api/v1/wallet/transfer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          credentials: "include",
          body: JSON.stringify({
            to_user_id: profile.id,
            amount: contributionAmount,
            idempotency_key: crypto.randomUUID(),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || data.message || "Failed to send contribution");
      }

      toast.success(`Sent ${contributionAmount} MLC to ${profile.username}`);
      setContributionDialogOpen(false);
      setContributionAmount(null);
    } catch (err) {
      setContributionError(err.message || "Failed to send contribution.");
    } finally {
      setContributionLoading(false);
    }
  }

  function closeContributionDialog() {
    if (contributionLoading) return;
    setContributionDialogOpen(false);
    setContributionAmount(null);
    setContributionError(null);
  }

  async function removeFriend() {
    if (!profile || friendLoading) return;

    setFriendLoading(true);
    setFriendError(null);

    try {
      const response = await fetch(
        `${AUTH_API_BASE_URL}/auth/friends/${profile.id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
          },
          credentials: "include",
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove friend");
      }

      setFriendStatus("none");
    } catch (err) {
      setFriendError(err.message);
    } finally {
      setFriendLoading(false);
    }
  }

  if (loading) return <div>Loading...</div>;

  if (error) return <div>Error: {error}</div>;

  if (!profile) return <div>Profile not found.</div>;

  const initials = (profile.username || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="flex flex-col items-center justify-center gap-4 rounded-lg p-6">
        <Avatar className="h-40 w-40 items-center justify-center">
          <AvatarImage
            src={profile.avatar_url || undefined}
            alt={`${profile.username}'s profile picture`}
          />
          <AvatarFallback className="text-4xl">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-3xl font-medium text-white">
            {profile.username}
          </h1>

          {profile.email && (
            <p className="text-lg text-muted-foreground">
              {profile.email}
            </p>
          )}
        </div>
      </div>

      <Card className="mx-auto mt-4 w-full">
        <CardContent className="grid w-full grid-cols-2 p-0 text-lg font-medium text-white lg:grid-cols-4">
          <div className="flex flex-col items-center justify-center border-b border-r p-4 text-center">
            {profile.username}
            <p className="text-sm text-muted-foreground">Username</p>
          </div>

          <div className="flex flex-col items-center justify-center border-b p-4 text-center lg:border-r">
            {profile.email || "Not provided"}
            <p className="text-sm text-muted-foreground">Email</p>
          </div>

          <div className="flex flex-col items-center justify-center border-r p-4 text-center">
            {profile.bio || "No bio available"}
            <p className="text-sm text-muted-foreground">About</p>
          </div>

          <div className="flex flex-col items-center justify-center p-4 text-center">
            {profile.next_surf || "Not provided"}
            <p className="text-sm text-muted-foreground">Next surf</p>
          </div>
        </CardContent>
      </Card>

      {!isItYou && (
        <div className="flex flex-col items-center justify-center mt-4 gap-2">
          {friendStatusLoading ? (
            <p className="text-sm text-muted-foreground">Checking friendship...</p>
          ) : friendStatus === "accepted" ? (
            <Button
              variant="destructive"
              onClick={removeFriend}
              disabled={friendLoading}
            >
              {friendLoading ? "Updating..." : "Remove friend"}
            </Button>
          ) : friendStatus === "pending" ? (
            <Button variant="secondary" disabled>
              Request Pending
            </Button>
          ) : (
            <Button
              onClick={addFriend}
              disabled={friendLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {friendLoading ? "Sending..." : "Add friend"}
            </Button>
          )}

          <Button
            onClick={() => {
              setContributionError(null);
              setContributionDialogOpen(true);
            }}
            disabled={contributionLoading}
          >
            Send contribution
          </Button>

          {friendError && (
            <p className="text-sm text-red-500">{friendError}</p>
          )}
        </div>
      )}

      <Dialog
        open={contributionDialogOpen}
        onOpenChange={(open) => {
          if (open) {
            setContributionDialogOpen(open);
          } else {
            closeContributionDialog();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send a contribution</DialogTitle>
            <DialogDescription>
              Choose a one-time amount to send to {profile.username}.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-3">
            {CONTRIBUTION_AMOUNTS.map((amount) => (
              <Button
                key={amount}
                type="button"
                variant={contributionAmount === amount ? "default" : "outline"}
                aria-pressed={contributionAmount === amount}
                disabled={contributionLoading}
                onClick={() => setContributionAmount(amount)}
                className="h-12 text-base"
              >
                {amount} MLC
              </Button>
            ))}
          </div>

          {contributionError && (
            <p role="alert" className="text-sm text-destructive">
              {contributionError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={contributionLoading}
              onClick={closeContributionDialog}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={contributionAmount === null || contributionLoading}
              onClick={sendContribution}
            >
              {contributionLoading ? "Sending..." : "Send once"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="w-full shadow-none border-0">
        <div className="flex items-center justify-center rounded-lg pt-6 py-3">
          <div className="text-2xl font-bold pt-6 px-6 text-white">
            Daily Activity
          </div>
        </div>

        <div className="w-full shadow-none border-0">
          <div className="flex items-center justify-center rounded-lg">
            <Heatmap interactive={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
