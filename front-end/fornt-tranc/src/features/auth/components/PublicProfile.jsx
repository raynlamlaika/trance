
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AUTH_API_BASE_URL } from "@/lib/api";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { DEFAULT_AVATAR_URL } from "@/features/auth/defaultAvatar";
import { toast } from "sonner";
import { getPublicCreatedTrustCircles, statusLabel } from "@/features/circles/components/CircleApi.jsx";


export function getPublicProfile(username) {
  return fetch(
    `${AUTH_API_BASE_URL}/auth/users/${encodeURIComponent(username)}`
  ).then(async (response) => {
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || data.message || "Failed to fetch public profile");
    }
    return data;
  });
}

export default function PublicProfile() {
  const { username } = useParams();
  const { accessToken, user, setAccessToken } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [createdCircles, setCreatedCircles] = useState([]);
  const [circlesLoading, setCirclesLoading] = useState(false);
  const [circlesError, setCirclesError] = useState(null);

  const [friendStatus, setFriendStatus] = useState("none");
  const [friendStatusLoading, setFriendStatusLoading] = useState(false);
  const [friendLoading, setFriendLoading] = useState(false);
  const [friendError, setFriendError] = useState(null);
  const [moderationLoading, setModerationLoading] = useState(false);
  const [moderationInfo, setModerationInfo] = useState(null);
  const isAdmin = user?.role === "admin";
  const [openLoanResult, setOpenLoanResult] = useState(null);
  const [loansLoading, setLoansLoading] = useState(false);
  const [loansError, setLoansError] = useState(null);

  useEffect(() => {
    if (!isAdmin || !profile?.id) {
      setOpenLoanResult(null);
      setLoansLoading(false);
      return;
    }

    const controller = new AbortController();

    async function fetchOpenLoan() {
      setLoansLoading(true);
      setLoansError(null);

      try {
        const response = await fetch(
          `/api/v1/loans/admin/users/${encodeURIComponent(profile.id)}/open-loan`,
          {
            method: "GET",
            headers: accessToken
              ? { Authorization: `Bearer ${accessToken}` }
              : {},
            credentials: "include",
            signal: controller.signal,
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || data.detail || data.error || "Could not load the user's open loan"
          );
        }

        setOpenLoanResult(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          setLoansError(error.message || "Could not load the user's open loan");
        }
      } finally {
        if (!controller.signal.aborted) setLoansLoading(false);
      }
    }

    fetchOpenLoan();
    return () => controller.abort();
  }, [isAdmin, profile?.id, accessToken]);
  const isItYou = Boolean(
    user && profile && (
      (user.id != null && profile.id != null && String(user.id) === String(profile.id)) ||
      (user.username && profile.username && user.username.toLowerCase() === profile.username.toLowerCase())
    )
  );
  const canModerateProfile = Boolean(
    user?.role === "admin" && moderationInfo?.userId === profile?.id &&
    moderationInfo?.role !== "admin" && !isItYou
  );

  useEffect(() => {
  if (!canModerateProfile || !profile?.id) {
    setOpenLoanResult(null);
    setLoansError(null);
    setLoansLoading(false);
    return;
  }

  const controller = new AbortController();

  async function loadOpenLoan() {
    setLoansLoading(true);
    setLoansError(null);
    setOpenLoanResult(null);

    try {
      const request = (token) =>
        fetch(
          `/api/v1/loans/admin/users/${encodeURIComponent(profile.id)}/open-loan`,
          {
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include",
            signal: controller.signal,
          }
        );

      let token = accessToken;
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
        setAccessToken(token);
        response = await request(token);
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || data.error || "Could not load loan status."
        );
      }

      setOpenLoanResult(data);
    } catch (error) {
      if (error.name !== "AbortError") {
        setLoansError(error.message || "Could not load loan status.");
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoansLoading(false);
      }
    }
  }

  loadOpenLoan();

  return () => controller.abort();
}, [accessToken, canModerateProfile, profile?.id, setAccessToken]);

  async function sendAdminRequest(path, method, body) {
    if (!accessToken) {
      throw new Error("Your session has expired. Please log in again.");
    }

    const request = (token) => fetch(`${AUTH_API_BASE_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body && { "Content-Type": "application/json" }),
      },
      credentials: "include",
      ...(body && { body: JSON.stringify(body) }),
    });

    let token = accessToken;
    let response = await request(token);

    if (response.status === 401) {
      const refreshResponse = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!refreshResponse.ok) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const refreshData = await refreshResponse.json();
      token = refreshData.accessToken;
      setAccessToken(token);
      response = await request(token);
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "Admin action failed.");
    }

    return data;
  }

  async function toggleProfileFreeze() {
    if (!profile || moderationLoading || !canModerateProfile) return;

    setModerationLoading(true);
    try {
      const data = await sendAdminRequest(
        `/auth/users/${profile.id}/freeze`,
        "PATCH",
        { frozen: moderationInfo?.status !== "frozen" }
      );
      setModerationInfo((current) => ({ ...current, status: data.status }));
      toast.success(data.status === "frozen" ? "Account frozen." : "Account unfrozen.");
    } catch (err) {
      toast.error(err.message || "Could not update account status.");
    } finally {
      setModerationLoading(false);
    }
  }

  async function deleteProfile() {
    if (!profile || moderationLoading || !canModerateProfile) return;
    if (!window.confirm(`Delete ${profile.username}'s account? This cannot be undone.`)) return;

    setModerationLoading(true);
    try {
      await sendAdminRequest(`/auth/users/${profile.id}`, "DELETE");
      toast.success(`${profile.username}'s account was deleted.`);
      navigate("/admin/users");
    } catch (err) {
      toast.error(err.message || "Could not delete account.");
    } finally {
      setModerationLoading(false);
    }
  }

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
    if (!profile?.id) return undefined;

    let cancelled = false;
    const controller = new AbortController();
    setCirclesLoading(true);
    setCirclesError(null);

    getPublicCreatedTrustCircles(profile.id, controller.signal)
      .then((circles) => {
        if (!cancelled) setCreatedCircles(circles);
      })
      .catch((err) => {
        if (!cancelled) {
          setCirclesError(err.message || "Could not load created circles.");
        }
      })
      .finally(() => {
        if (!cancelled) setCirclesLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [profile?.id]);

  useEffect(() => {
    let cancelled = false;

    if (!profile || user?.role !== "admin" || isItYou) {
      return () => {
        cancelled = true;
      };
    }

    async function loadModerationInfo() {
      try {
        const request = (token) => fetch(
          `${AUTH_API_BASE_URL}/auth/users/${profile.id}/moderation`,
          {
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include",
          }
        );

        let token = accessToken;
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
          setAccessToken(token);
          response = await request(token);
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || "Could not load moderation details.");
        }

        if (!cancelled) setModerationInfo({ ...data, userId: profile.id });
      } catch (err) {
        if (!cancelled) toast.error(err.message || "Could not load moderation details.");
      }
    }

    loadModerationInfo();

    return () => {
      cancelled = true;
    };
  }, [accessToken, isItYou, profile, setAccessToken, user?.role]);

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
          throw new Error("Couldn't check this friendship right now. Please try again.");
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
            src={profile.avatar_url || DEFAULT_AVATAR_URL}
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
        </div>
      </div>

      <Card className="mx-auto mt-4 w-full">
        <CardContent className="grid w-full grid-cols-1 p-0 text-base font-medium text-white md:grid-cols-3">
          <div className="flex flex-col items-center justify-center border-b p-4 text-center md:border-r">
            {profile.created_at
              ? new Date(profile.created_at).toLocaleDateString()
              : "Not available"}
            <p className="text-sm text-muted-foreground">Member since</p>
          </div>

          <div className="flex flex-col items-center justify-center border-b p-4 text-center md:border-r">
            {profile.bio || "No bio shared"}
            <p className="text-sm text-muted-foreground">About</p>
          </div>

          <div className="flex flex-col items-center justify-center p-4 text-center">
            {profile.next_surf || "No goal shared"}
            <p className="text-sm text-muted-foreground">Next goal</p>
          </div>
        </CardContent>
      </Card>

      {canModerateProfile && (
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={toggleProfileFreeze}
            disabled={moderationLoading}
          >
            {moderationLoading
              ? "Updating..."
              : moderationInfo?.status === "frozen"
                ? "Unfreeze account"
                : "Freeze account"}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={deleteProfile}
            disabled={moderationLoading}
          >
            {moderationLoading ? "Working..." : "Delete account"}
          </Button>
        </div>
      )}

      {canModerateProfile && (
        <section className="mt-6 space-y-3" aria-labelledby="user-loan-title">
          <h2 id="user-loan-title" className="text-xl font-semibold text-white">
            Loan status
          </h2>

          {loansLoading ? (
            <p className="text-sm text-muted-foreground">Loading loan status...</p>
          ) : loansError ? (
            <p role="alert" className="text-sm text-destructive">
              {loansError}
            </p>
          ) : openLoanResult?.has_open_loan && openLoanResult.loan ? (
            <Card className="p-3">
              <CardContent className="space-y-2">
                <p className="font-medium text-white">
                  Open loan: {openLoanResult.loan.status}
                </p>
                <p className="text-sm text-muted-foreground">
                  Loan ID: {openLoanResult.loan.id}
                </p>
              </CardContent>
            </Card>
          ) : (
            <p className="rounded-xl border border-border p-4 text-sm text-muted-foreground">
              No open loan.
            </p>
          )}
        </section>
      )}

      {!isItYou && (
        <div className="mt-4 flex flex-col items-center justify-center gap-2">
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

          {friendError && (
            <p className="text-sm text-red-500">{friendError}</p>
          )}
        </div>
      )}

      <section className="mt-6 space-y-3" aria-labelledby="created-circles-title">
        <h2 id="created-circles-title" className="text-xl font-semibold text-white">
          Recent circles
        </h2>
        {circlesLoading ? (
          <p className="text-sm text-muted-foreground">Loading circles...</p>
        ) : circlesError ? (
          <p role="alert" className="text-sm text-destructive">{circlesError}</p>
        ) : createdCircles.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {createdCircles.map((circle) => (
              <Card key={circle.id} className="h-full p-3">
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-white">{circle.name}</h3>
                    <span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
                      {statusLabel(circle.status)}
                    </span>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Rounds</dt>
                      <dd className="text-white">{circle.NumberOfRounds}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Contribution amount</dt>
                      <dd className="text-white">
                        {Number(circle.monthlyAmount).toFixed(2)} MLC
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-border p-4 text-sm text-muted-foreground">
            No circles created yet.
          </p>
        )}
      </section>
      (canModerateProfile && moderationInfo?.status === "frozen") && (
        <section className="mt-6 space-y-3" aria-labelledby="user-loan-title">
          <h2 id="user-loan-title" className="text-xl font-semibold text-white">
            User open loan
          </h2>

          {loansLoading ? (
            <p className="text-sm text-muted-foreground">Loading loan...</p>
          ) : loansError ? (
            <p role="alert" className="text-sm text-destructive">{loansError}</p>
          ) : openLoanResult?.has_open_loan && openLoanResult.loan ? (
            <Card className="h-full p-3">
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-white">
                    Loan #{openLoanResult.loan.id}
                  </h3>
                  <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
                    {openLoanResult.loan.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  User ID: {openLoanResult.user_id}
                </p>
              </CardContent>
            </Card>
          ) : (
            <p className="rounded-xl border border-border p-4 text-sm text-muted-foreground">
              No open loan found.
            </p>
          )}
        </section>
      )
    </div>
  );
}
