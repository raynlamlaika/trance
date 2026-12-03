
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AUTH_API_BASE_URL } from "@/lib/api";
import { useAuth } from "@/features/auth/hooks/useAuth";

export function Friends() {
    const [username, setUsername] = useState("");
    const [friendRequests, setFriendRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(true);
    const [requestsError, setRequestsError] = useState(null);
    const [actionError, setActionError] = useState(null);
    const [actingOnRequestId, setActingOnRequestId] = useState(null);
    const navigate = useNavigate();
    const { accessToken } = useAuth();

    useEffect(() => {
        let cancelled = false;

        async function loadFriendRequests() {
            if (!accessToken) {
                setFriendRequests([]);
                setRequestsError("Sign in to view friend requests.");
                setRequestsLoading(false);
                return;
            }

            setRequestsLoading(true);
            setRequestsError(null);

            try {
                const response = await fetch(
                    `${AUTH_API_BASE_URL}/auth/friends/listrequested`,
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        credentials: "include",
                    }
                );
                const data = await response.json().catch(() => null);

                if (!response.ok) {
                    throw new Error(data?.message || "Failed to load friend requests.");
                }
                if (!Array.isArray(data)) {
                    throw new Error("The server returned an invalid friend request list.");
                }

                if (!cancelled) setFriendRequests(data);
            } catch (error) {
                if (!cancelled) {
                    setRequestsError(error.message || "Failed to load friend requests.");
                }
            } finally {
                if (!cancelled) setRequestsLoading(false);
            }
        }

        loadFriendRequests();

        return () => {
            cancelled = true;
        };
    }, [accessToken]);

    const handleSearch = (event) => {
        event.preventDefault();
        const query = username.trim();
        if (!query) return;

        if (query.toLowerCase() === "friends") {
            navigate("/friends");
            return;
        }

        navigate(`/users/${encodeURIComponent(query)}`);
    };
    async function respondToRequest(requestId, action) {
        if (!accessToken || actingOnRequestId !== null) return;

        setActingOnRequestId(requestId);
        setActionError(null);

        try {
            const response = await fetch(
                `${AUTH_API_BASE_URL}/auth/friends/${action}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                    credentials: "include",
                    body: JSON.stringify({ requestId }),
                }
            );
            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(data?.message || `Failed to ${action} friend request.`);
            }

            setFriendRequests((requests) =>
                requests.filter((request) => request.id !== requestId)
            );
        } catch (error) {
            setActionError(error.message || `Failed to ${action} friend request.`);
        } finally {
            setActingOnRequestId(null);
        }
    }

    return (
        <section className="min-h-full p-6 text-white sm:p-8">
            <div className="mx-auto max-w-5xl">
                <header className="mb-6">
                    <h1 className="text-2xl font-semibold">Friends</h1>
                    <p className="mt-2 text-sm text-gray-400">
                        You have {friendRequests.length} pending friend request(s).
                    </p>
                </header>

                <form onSubmit={handleSearch} role="search" className="mb-8 flex gap-2">
                    <Input
                        type="search"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        placeholder="Search username or type friends"
                        aria-label="Search usernames or open the Friends page"
                        autoComplete="off"
                        required
                        minLength={3}
                        className="h-10 border-border bg-surface text-white"
                    />
                    <button
                        type="submit"
                        aria-label="Search"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-white transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <Search size={18} />
                    </button>
                </form>

                <section aria-labelledby="friend-requests-heading">
                    <h2 id="friend-requests-heading" className="mb-4 text-lg font-medium">
                        Friend requests
                    </h2>

                    {requestsLoading && (
                        <p className="text-sm text-gray-400">Loading friend requests...</p>
                    )}

                    {requestsError && (
                        <p role="alert" className="text-sm text-red-400">
                            {requestsError}
                        </p>
                    )}

                    {actionError && (
                        <p role="alert" className="mb-4 text-sm text-red-400">
                            {actionError}
                        </p>
                    )}

                    {!requestsLoading && !requestsError && friendRequests.length === 0 && (
                        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-border bg-surface p-8 text-center">
                            <Users aria-hidden="true" className="mb-4 text-gray-400" size={32} />
                            <p className="text-sm text-gray-400">No pending friend requests.</p>
                        </div>
                    )}

                    {friendRequests.length > 0 && (
                        <ul className="space-y-3">
                            {friendRequests.map((request) => (
                                <li
                                    key={request.id}
                                    className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div>
                                        <p className="font-medium text-white">
                                            {request.requester?.username || "Unknown user"}
                                        </p>
                                        <p className="text-sm text-gray-400">
                                            Sent you a friend request
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => respondToRequest(request.id, "accept")}
                                            disabled={actingOnRequestId !== null}
                                            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {actingOnRequestId === request.id ? "Updating..." : "Accept"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => respondToRequest(request.id, "reject")}
                                            disabled={actingOnRequestId !== null}
                                            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </section>
    );
}