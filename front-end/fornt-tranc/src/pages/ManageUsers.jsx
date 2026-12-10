import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Search, UserRound } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AUTH_API_BASE_URL } from "@/lib/api";
import { searchUsers as searchUserAccounts } from "@/features/auth/userSearch";

export default function ManageUsers() {
  const { user, accessToken, setAccessToken } = useAuth();
  const [query, setQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [frozenUsers, setFrozenUsers] = useState([]);
  const [frozenLoading, setFrozenLoading] = useState(true);
  const [frozenError, setFrozenError] = useState("");
  const [usersToBeFrozen, setUsersToBeFrozen] = useState([]);
  const [toBeFrozenLoading, setToBeFrozenLoading] = useState(true);
  const [toBeFrozenError, setToBeFrozenError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadFrozenUsers() {
      setFrozenLoading(true);
      setFrozenError("");

      try {
        const request = (token) => fetch(`${AUTH_API_BASE_URL}/auth/users/frozen`, {
          headers: { Authorization: `Bearer ${token}` },
          credentials: "include",
        });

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

        const data = await response.json().catch(() => null);
        if (!response.ok || !Array.isArray(data)) {
          throw new Error(data?.message || "Could not load frozen accounts.");
        }

        if (!cancelled) setFrozenUsers(data);
      } catch (requestError) {
        if (!cancelled) {
          setFrozenUsers([]);
          setFrozenError(requestError.message || "Could not load frozen accounts.");
        }
      } finally {
        if (!cancelled) setFrozenLoading(false);
      }
    }

    if (user?.role === "admin") loadFrozenUsers();

    return () => {
      cancelled = true;
    };
  }, [accessToken, setAccessToken, user?.role]);

  useEffect(() => {
    let cancelled = false;

    async function loadUsersToBeFrozen() {
      setToBeFrozenLoading(true);
      setToBeFrozenError("");

      try {
        const request = (token) => fetch(
          `${API_BASE_URL_LOANS}/tobefrezzed`,
          {
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include",
          },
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

        const data = await response.json().catch(() => null);
        if (!response.ok || !Array.isArray(data)) {
          throw new Error(data?.message || "Could not load accounts to be frozen.");
        }

        if (!cancelled) setUsersToBeFrozen(data);
      } catch (requestError) {
        if (!cancelled) {
          setUsersToBeFrozen([]);
          setToBeFrozenError(
            requestError.message || "Could not load accounts to be frozen.",
          );
        }
      } finally {
        if (!cancelled) setToBeFrozenLoading(false);
      }
    }

    if (user?.role === "admin") loadUsersToBeFrozen();

    return () => {
      cancelled = true;
    };
  }, [accessToken, setAccessToken, user?.role]);

  if (user?.role !== "admin") {
    return <Navigate to="/data" replace />;
  }

  async function searchUsers(event) {
    event.preventDefault();
    const normalizedQuery = query.trim();

    if (normalizedQuery.length < 2) {
      setUsers([]);
      setSearchedQuery("");
      setError("Enter at least 2 characters to search.");
      return;
    }

    setLoading(true);
    setError("");
    setSearchedQuery(normalizedQuery);

    try {
      const results = await searchUserAccounts(normalizedQuery, { accessToken });
      setUsers(results);
    } catch (requestError) {
      setUsers([]);
      setError(requestError.message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  }

  const visibleFrozenUsers = frozenUsers.slice(-5);
  const visibleUsersToBeFrozen = usersToBeFrozen.slice(-5);

  return (
    <main className="mx-auto w-full max-w-5xl p-4 text-foreground sm:p-6 lg:p-8">
      <header className="mb-6 border-b border-border pb-5">
        <p className="text-sm font-medium text-primary">Administration</p>
        <h1 className="mt-1 text-2xl font-semibold">Manage users</h1>
      </header>

      <form onSubmit={searchUsers} className="mb-6 flex max-w-xl gap-2">
        <label className="sr-only" htmlFor="user-search">Search users by username</label>
        <input
          id="user-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by username"
          className="h-10 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
        <button
          type="submit"
          disabled={loading}
          aria-label="Search users"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          <Search size={16} aria-hidden="true" />
          Search
        </button>
      </form>

      {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
      {loading && <p className="text-sm text-muted-foreground">Searching users...</p>}
      {!loading && searchedQuery && !error && users.length === 0 && (
        <p className="text-sm text-muted-foreground">No users found.</p>
      )}

      {users.length > 0 && (
        <ul className="divide-y divide-border border-y border-border">
          {users.map((listedUser) => (
            <li key={listedUser.id}>
              <Link
                to={`/users/${encodeURIComponent(listedUser.username)}`}
                className="flex min-h-16 items-center gap-3 py-3 hover:bg-muted/40"
              >
                {listedUser.avatar_url ? (
                  <img
                    src={listedUser.avatar_url}
                    alt=""
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-muted text-muted-foreground">
                    <UserRound size={18} aria-hidden="true" />
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate font-medium">
                  {listedUser.username}
                </span>
                <span className="text-sm text-muted-foreground">View profile</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold">Frozen accounts</h2>
          {!frozenLoading && !frozenError && (
            <span className="text-sm text-muted-foreground">{frozenUsers.length}</span>
          )}
        </div>

        {frozenLoading && <p className="text-sm text-muted-foreground">Loading frozen accounts...</p>}
        {frozenError && <p role="alert" className="text-sm text-destructive">{frozenError}</p>}
        {!frozenLoading && !frozenError && frozenUsers.length === 0 && (
          <p className="text-sm text-muted-foreground">No frozen accounts.</p>
        )}
        {frozenUsers.length > 0 && (
          <ul className="divide-y divide-border border-y border-border">
            {visibleFrozenUsers.map((frozenUser) => (
              <li key={frozenUser.id}>
                <Link
                  to={`/users/${encodeURIComponent(frozenUser.username)}`}
                  className="flex min-h-16 items-center gap-3 py-3 hover:bg-muted/40"
                >
                  {frozenUser.avatar_url ? (
                    <img
                      src={frozenUser.avatar_url}
                      alt=""
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-muted text-muted-foreground">
                      <UserRound size={18} aria-hidden="true" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {frozenUser.username}
                  </span>
                  <span className="text-sm text-muted-foreground">Frozen</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold">To be frozen</h2>
          {!toBeFrozenLoading && !toBeFrozenError && (
            <span className="text-sm text-muted-foreground">{usersToBeFrozen.length}</span>
          )}
        </div>

        {toBeFrozenLoading && (
          <p className="text-sm text-muted-foreground">Loading accounts to be frozen...</p>
        )}
        {toBeFrozenError && (
          <p role="alert" className="text-sm text-destructive">{toBeFrozenError}</p>
        )}
        {!toBeFrozenLoading && !toBeFrozenError && usersToBeFrozen.length === 0 && (
          <p className="text-sm text-muted-foreground">No accounts are scheduled to be frozen.</p>
        )}
        {visibleUsersToBeFrozen.length > 0 && (
          <ul className="divide-y divide-border border-y border-border">
            {visibleUsersToBeFrozen.map((scheduledUser) => (
              <li key={scheduledUser.id}>
                <Link
                  to={`/users/${encodeURIComponent(scheduledUser.username)}`}
                  className="flex min-h-16 items-center gap-3 py-3 hover:bg-muted/40"
                >
                  {scheduledUser.avatar_url ? (
                    <img
                      src={scheduledUser.avatar_url}
                      alt=""
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-muted text-muted-foreground">
                      <UserRound size={18} aria-hidden="true" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {scheduledUser.username}
                  </span>
                  <span className="text-sm text-muted-foreground">Scheduled</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
