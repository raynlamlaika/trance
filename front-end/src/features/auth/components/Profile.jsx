import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";


import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import {
  Dialog,
  DialogContent,
  DialogHeader,
} from "@/components/ui/dialog";

import { useState } from "react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { DEFAULT_AVATAR_URL } from "@/features/auth/defaultAvatar";
import { ProfileInformationForm } from "./ProfileHelper";
import { AUTH_API_BASE_URL } from "@/lib/api";

const EMPTY_PASSWORDS = {
  oldPassword: "",
  newPassword: "",
  confirmNewPassword: "",
};

function ContributorRequestCard() {
  const { auth, setAccessToken, setAuth, setUserRole } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const role = auth?.user?.role;

  if (role !== "user" && role !== "contributor") {
    return null;
  }

  const handleRequest = async () => {
    setIsSubmitting(true);
    try {
      const request = (token) => fetch(
        `${AUTH_API_BASE_URL}/auth/users/me/contributor-request`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        }
      );

      let token = auth?.accessToken;
      let response = token ? await request(token) : null;

      if (!response || response.status === 401) {
        const refreshResponse = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        if (!refreshResponse.ok) {
          throw new Error("Your session has expired. Please log in again.");
        }

        const refreshData = await refreshResponse.json();
        token = refreshData.accessToken;
        if (!token) {
          throw new Error("Could not refresh your session. Please log in again.");
        }
        setAccessToken(token);
        response = await request(token);
      }

      const responseBody = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(responseBody?.message || "Failed to request contributor access.");
      }

      const nextToken = responseBody?.accessToken || token;
      setAccessToken(nextToken);
      setAuth((current) => ({
        ...current,
        user: current.user
          ? { ...current.user, role: responseBody?.role || "contributor" }
          : current.user,
      }));
      setUserRole(responseBody?.role || "contributor");
      toast.success(
        responseBody?.alreadyContributor
          ? "You already have contributor access."
          : "Contributor access granted."
      );
    } catch (error) {
      toast.error(error.message || "Failed to request contributor access.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="mt-4 w-full p-6">
      <CardContent className="space-y-4">
        <div>
          <h3 className="text-lg font-medium">Contributor access</h3>
          <p className="text-sm text-muted-foreground">
            Contributors can create and manage TrustCircles. Access is granted after your pool activity is verified.
          </p>
        </div>
        {role === "contributor" ? (
          <p className="text-sm font-medium text-emerald-400">Contributor access is active.</p>
        ) : (
          <Button type="button" onClick={handleRequest} disabled={isSubmitting}>
            {isSubmitting ? "Checking eligibility..." : "Request contributor role"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function ChangePasswordForm() {
  const { auth, setAccessToken } = useAuth();
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setPasswords((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (passwords.newPassword !== passwords.confirmNewPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const request = (token) => fetch(
        `${AUTH_API_BASE_URL}/auth/users/me/change-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          body: JSON.stringify(passwords),
        }
      );

      let token = auth?.accessToken;
      let response = token ? await request(token) : null;

      if (!response || response.status === 401) {
        const refreshResponse = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        if (!refreshResponse.ok) {
          throw new Error("Your session has expired. Please log in again.");
        }

        const refreshData = await refreshResponse.json();
        token = refreshData.accessToken;
        if (!token) {
          throw new Error("Could not refresh your session. Please log in again.");
        }
        setAccessToken(token);
        response = await request(token);
      }

      const responseBody = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(responseBody?.message || "Failed to change password.");
      }

      setPasswords(EMPTY_PASSWORDS);
      toast.success("Password changed successfully.");
    } catch (error) {
      toast.error(error.message || "Failed to change password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="mt-4 w-full p-6">
      <CardContent className="space-y-4">
        <div>
          <h3 className="text-lg font-medium">Change password</h3>
          <p className="text-sm text-muted-foreground">
            Enter your current password and choose a new one.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="current-password">Current password</label>
            <Input
              id="current-password"
              name="oldPassword"
              type="password"
              autoComplete="current-password"
              value={passwords.oldPassword}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="new-password">New password</label>
            <Input
              id="new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={passwords.newPassword}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="confirm-new-password">Confirm new password</label>
            <Input
              id="confirm-new-password"
              name="confirmNewPassword"
              type="password"
              autoComplete="new-password"
              value={passwords.confirmNewPassword}
              onChange={handleChange}
              required
            />
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Updating..." : "Update password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function Profile() {
  const { auth, setAccessToken, setAuth } = useAuth();
  const user = auth?.user;
  const [open, setOpen] = useState(false);
  const [isRequestingContributor, setIsRequestingContributor] = useState(false);
  const handleChangingInfo = () => {
    setOpen(true);
  };

  const requestContributor = async () => {
    if (!user?.id || user.role !== "user" || isRequestingContributor) return;

    setIsRequestingContributor(true);
    try {
      const request = (token) => fetch(
        `${AUTH_API_BASE_URL}/auth/users/${encodeURIComponent(user.id)}/requesttobecontributor`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        }
      );

      let token = auth?.accessToken;
      let response = token ? await request(token) : null;

      if (!response || response.status === 401) {
        const refreshResponse = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        if (!refreshResponse.ok) {
          throw new Error("Your session has expired. Please log in again.");
        }

        const refreshData = await refreshResponse.json();
        token = refreshData.accessToken;
        if (!token) throw new Error("Could not refresh your session. Please log in again.");
        setAccessToken(token);
        response = await request(token);
      }

      const updatedUser = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(updatedUser.message || "Could not request contributor access.");
      }

      setAuth((previous) => ({
        ...previous,
        user: {
          ...(previous?.user ?? {}),
          ...updatedUser,
          role: updatedUser.role ?? "contributor",
        },
      }));

      const refreshResponse = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (refreshResponse.ok) {
        const refreshData = await refreshResponse.json();
        if (refreshData.accessToken) setAccessToken(refreshData.accessToken);
      }

      toast.success("Contributor access granted.");
    } catch (error) {
      toast.error(error.message || "Could not request contributor access.");
    } finally {
      setIsRequestingContributor(false);
    }
  };

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString()
    : "Not available";

  return (
    <>
      <div className="w-full shadow-none border-0">
        <div className="flex items-center justify-center rounded-lg p-6">   
        {/* Profile picture */}
          <div className="flex flex-col items-center justify-center gap-4">
            <Avatar className="h-40 w-40 items-center justify-center ">
            <AvatarImage
              src={user?.avatar_url || DEFAULT_AVATAR_URL}
              alt={`${user?.username || "User"}'s profile picture`}
            />
            <AvatarFallback className="text-4xl">
              {(user?.username || "U").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent
              overlayClassName="bg-black/10 backdrop-blur-sm"
              className="w-[87vw] max-w-[87vw] sm:max-w-xl md:max-w-2xl lg:max-w-4xl xl:max-w-5xl max-h-[88vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex flex-col gap-4 bg-black p-4 sm:p-6"
            >
              <DialogHeader>

                <ProfileInformationForm setOpen={setOpen} />
              </DialogHeader>
            </DialogContent>
          </Dialog>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleChangingInfo}
                className="mt-auto self-center text-3xl font-medium text-white hover:text-foreground hover:text-blue-400 transition-colors duration-200"
              >
                {user?.username || "UsreName in valid"}
                <p className="text-lg text-muted-foreground">
                  {user?.email
                    ? `${user.email[0]}*******${user.email.substring(user.email.indexOf("@"))}`
                    : ""}
                </p>
              </button>
              {user && ["user", "contributor"].includes(user.role) && (
                <Button
                  type="button"
                  variant="outline"
                  className="self-center"
                  onClick={requestContributor}
                  disabled={user.role === "contributor" || isRequestingContributor}
                >
                  {user.role === "contributor"
                    ? "Already a contributor"
                    : isRequestingContributor
                      ? "Checking pool contribution..."
                      : "Request to become a contributor"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      <Card className="mx-auto mt-4 flex w-5/6 flex-col items-center justify-center">
        <CardContent className="grid w-full grid-cols-2 p-0 text-lg font-medium text-white lg:grid-cols-4">
          <div className="flex flex-col items-center justify-center border-b border-r p-4 text-center">
            {memberSince}
            <p className="text-sm text-muted-foreground">Member since</p>
          </div>

          <div className="flex flex-col items-center justify-center border-b p-4 text-center lg:border-r">
            {user?.role || "Member"}
            <p className="text-sm text-muted-foreground">Account type</p>
          </div>

          <div className="flex flex-col items-center justify-center border-r p-4 text-center">
            {user?.email_verified ? "Verified" : "Not verified"}
            <p className="text-sm text-muted-foreground">Email</p>
          </div>

          <div className="flex flex-col items-center justify-center p-4 text-center">
            {user?.next_surf || "Not set"}
            <p className="text-sm text-muted-foreground">Next goal</p>
          </div>
        </CardContent>
      </Card>
      <Card className="mt-4 w-full p-12">
        <CardContent>
          <h3 className="text-lg font-medium">About you</h3>
          <p className="mt-3 whitespace-pre-wrap text-muted-foreground">
            {user?.bio || "Add a short bio to tell others about yourself."}
          </p>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Email address</dt>
              <dd className="break-all font-medium">{user?.email || "Not provided"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="font-medium">{user?.phone || "Not provided"}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
      <ContributorRequestCard />
      <ChangePasswordForm />
    </>
  );
}
