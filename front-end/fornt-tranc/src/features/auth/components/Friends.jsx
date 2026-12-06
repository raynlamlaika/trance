
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Users, UserRound, ChevronDown, ChevronUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AUTH_API_BASE_URL } from "@/lib/api";
import { useAuth } from "@/features/auth/hooks/useAuth";

export function Friends() {
    const [username, setUsername] = useState("");
    const [friendRequests, setFriendRequests] = useState([]);
    const [list, setList] = useState([]);
    const [userSuggestions, setUserSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestionsLoading, setSuggestionsLoading] = useState(false);

    const [requestsLoading, setRequestsLoading] = useState(true);
    const [friendsLoading, setFriendsLoading] = useState(true);
    const [requestsError, setRequestsError] = useState(null);
    const [friendsError, setFriendsError] = useState(null);

    const [actionError, setActionError] = useState(null);
    const [actingOnRequestId, setActingOnRequestId] = useState(null);
    const [showAllFriends, setShowAllFriends] = useState(false);

    const navigate = useNavigate();
    const { accessToken } = useAuth();

    useEffect(() => {
        const query = username.trim();

        if (query.length < 2 || !accessToken) {
            setUserSuggestions([]);
            setSuggestionsLoading(false);
            return;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(async () => {
            setSuggestionsLoading(true);

            try {
                const response = await fetch(
                    `${AUTH_API_BASE_URL}/auth/users/search?q=${encodeURIComponent(query)}`,
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        credentials: "include",
                        signal: controller.signal,
                    }
                );

                const data = await response.json().catch(() => null);

                if (!response.ok || !Array.isArray(data)) {
                    throw new Error("Failed to search users.");
                }

                setUserSuggestions(data);
            } catch (error) {
                if (error.name !== "AbortError") setUserSuggestions([]);
            } finally {
                if (!controller.signal.aborted) setSuggestionsLoading(false);
            }
        }, 250);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [username, accessToken]);

    // Load friend requests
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
                        cache: "no-store",
                        credentials: "include",
                    }
                );

                const data = await response.json().catch(() => null);

                if (!response.ok) {
                    throw new Error(data?.message || "Failed to load friend requests.");
                }

                if (!Array.isArray(data)) {
                    throw new Error("Invalid friend request list.");
                }

                if (!cancelled) setFriendRequests(data);
            } catch (error) {
                if (!cancelled) {
                    setRequestsError(error.message);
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

    // Load accepted friends
    useEffect(() => {
        let cancelled = false;
        let requestInFlight = false;

        async function loadFriends(initialLoad = false) {
            if (requestInFlight) return;
            requestInFlight = true;

            if (!accessToken) {
                setList([]);
                setFriendsError("Sign in to view your friends.");
                setFriendsLoading(false);
                requestInFlight = false;
                return;
            }

            if (initialLoad) {
                setFriendsLoading(true);
                setFriendsError(null);
            }

            try {
                const response = await fetch(
                    `${AUTH_API_BASE_URL}/auth/friends/list`,
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        cache: "no-store",
                        credentials: "include",
                    }
                );

                const data = await response.json().catch(() => null);

                if (!response.ok) {
                    throw new Error(data?.message || "Failed to load friends.");
                }

                if (!Array.isArray(data)) {
                    throw new Error("Invalid friends list.");
                }

                if (!cancelled) {
                    setList(data);
                    setFriendsError(null);
                }
            } catch (error) {
                if (!cancelled && initialLoad) {
                    setFriendsError(error.message || "Failed to load friends.");
                }
            } finally {
                requestInFlight = false;
                if (!cancelled && initialLoad) setFriendsLoading(false);
            }
        }

        loadFriends(true);
        const pollTimer = setInterval(() => loadFriends(), 5000);

        return () => {
            cancelled = true;
            clearInterval(pollTimer);
        };
    }, [accessToken]);

    const handleSearch = (event) => {
        event.preventDefault();

        const query = username.trim();
        if (!query) return;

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

            // Refresh friends list after accepting a request
            if (action === "accept") {
                const friendsResponse = await fetch(
                    `${AUTH_API_BASE_URL}/auth/friends/list`,
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },
                        credentials: "include",
                    }
                );

                const friendsData = await friendsResponse.json().catch(() => null);

                if (!friendsResponse.ok || !Array.isArray(friendsData)) {
                    throw new Error("Request accepted, but failed to refresh friends list.");
                }

                setList(friendsData);
            }
        } catch (error) {
            setActionError(error.message || `Failed to ${action} friend request.`);
        } finally {
            setActingOnRequestId(null);
        }
    }

    const visibleFriends = showAllFriends ? list : list.slice(0, 5);

    return (
        <section className="min-h-full p-6 text-white sm:p-8">
            <div className="mx-auto max-w-5xl">

                <header className="mb-6">
                    <h1 className="text-2xl font-semibold">Friends</h1>
                    <p className="mt-2 text-sm text-gray-400">
                        You have {friendRequests.length} pending friend request(s).
                    </p>
                </header>

                {/* Search */}
                <form onSubmit={handleSearch} role="search" className="relative mb-8 flex gap-2">
                    <div className="relative min-w-0 flex-1">
                        <Input
                            type="search"
                            value={username}
                            onChange={(event) => {
                                setUsername(event.target.value);
                                setShowSuggestions(true);
                            }}
                            onFocus={() => setShowSuggestions(true)}
                            placeholder="Search username"
                            aria-label="Search usernames"
                            aria-controls="user-search-suggestions"
                            aria-expanded={showSuggestions && username.trim().length >= 2}
                            autoComplete="off"
                            required
                            minLength={2}
                            className="h-10 border-border bg-surface text-white"
                        />

                        {showSuggestions && username.trim().length >= 2 && (
                            <ul
                                id="user-search-suggestions"
                                className="absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden rounded-md border border-border bg-surface shadow-lg"
                            >
                                {suggestionsLoading ? (
                                    <li className="px-3 py-2 text-sm text-gray-400">Searching...</li>
                                ) : userSuggestions.length > 0 ? (
                                    userSuggestions.map((user) => (
                                        <li key={user.id}>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setUsername(user.username);
                                                    setUserSuggestions([]);
                                                    setShowSuggestions(false);
                                                    navigate(`/users/${encodeURIComponent(user.username)}`);
                                                }}
                                                className="w-full px-3 py-2 text-left text-sm text-white hover:bg-background"
                                            >
                                                <span className="flex items-center gap-2">
                                                    {user.avatar_url ? (
                                                        <img
                                                            src={user.avatar_url}
                                                            alt=""
                                                            className="h-7 w-7 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-xs text-primary">
                                                            {(user.username || "U").slice(0, 2).toUpperCase()}
                                                        </span>
                                                    )}
                                                    {user.username}
                                                </span>
                                            </button>
                                        </li>
                                    ))
                                ) : (
                                    <li className="px-3 py-2 text-sm text-gray-400">No users found.</li>
                                )}
                            </ul>
                        )}
                    </div>

                    <button
                        type="submit"
                        aria-label="Search"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-white transition hover:bg-blue-600"
                    >
                        <Search size={18} />
                    </button>
                </form>

                {/* Friend Requests */}
                <section aria-labelledby="friend-requests-heading" className="mb-10">
                    <h2 id="friend-requests-heading" className="mb-4 text-lg font-medium">
                        Friend requests
                    </h2>

                    {requestsLoading && (
                        <p className="text-sm text-gray-400">
                            Loading friend requests...
                        </p>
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
                        <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-border bg-surface p-8 text-center">
                            <Users size={32} className="mb-3 text-gray-400" />
                            <p className="text-sm text-gray-400">
                                No pending friend requests.
                            </p>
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
                                            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600 disabled:opacity-50"
                                        >
                                            {actingOnRequestId === request.id ? "Updating..." : "Accept"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => respondToRequest(request.id, "reject")}
                                            disabled={actingOnRequestId !== null}
                                            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-background disabled:opacity-50"
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* My Friends */}
                <section aria-labelledby="my-friends-heading" className="mb-10">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 id="my-friends-heading" className="text-lg font-medium">
                                My Friends
                            </h2>
                            <p className="mt-1 text-sm text-gray-400">
                                {list.length} friend(s)
                            </p>
                        </div>
                    </div>

                    {friendsLoading && (
                        <p className="text-sm text-gray-400">Loading friends...</p>
                    )}

                    {friendsError && (
                        <p role="alert" className="text-sm text-red-400">
                            {friendsError}
                        </p>
                    )}

                    {!friendsLoading && !friendsError && list.length === 0 && (
                        <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-border bg-surface p-8 text-center">
                            <Users size={32} className="mb-3 text-gray-400" />
                            <p className="font-medium">No friends yet</p>
                            <p className="mt-1 text-sm text-gray-400">
                                Search for people and start connecting.
                            </p>
                        </div>
                    )}

                    {!friendsLoading && !friendsError && list.length > 0 && (
                        <>
                            <ul className="space-y-3">
                                {visibleFriends.map((friend) => (
                                    <li key={friend.id}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(`/users/${encodeURIComponent(friend.username)}`)
                                            }
                                            className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface p-4 text-left transition hover:border-primary hover:bg-background"
                                        >
                                            {friend.avatar_url ? (
                                                <img
                                                    src={friend.avatar_url}
                                                    alt=""
                                                    className="h-11 w-11 shrink-0 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                                                    <UserRound size={21} />
                                                </div>
                                            )}

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-medium text-white">
                                                    {friend.username || "Unknown user"}
                                                </p>
                                                <p className="flex items-center gap-1.5 text-xs text-gray-400">
                                                    <span
                                                        aria-hidden="true"
                                                        className={`h-2 w-2 rounded-full ${friend.online === true ? "bg-emerald-500" : friend.online === false ? "bg-gray-500" : "animate-pulse bg-gray-400"}`}
                                                    />
                                                    {friend.online === true ? "Online" : friend.online === false ? "Offline" : "Checking..."}
                                                </p>
                                            </div>

                                            <span className="text-xs text-gray-400">
                                                View profile
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>

                            {list.length > 5 && (
                                <button
                                    type="button"
                                    onClick={() => setShowAllFriends(!showAllFriends)}
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-border py-3 text-sm font-medium text-gray-300 transition hover:bg-surface hover:text-white"
                                >
                                    {showAllFriends ? (
                                        <>
                                            Show less <ChevronUp size={16} />
                                        </>
                                    ) : (
                                        <>
                                            View more ({list.length - 5}) <ChevronDown size={16} />
                                        </>
                                    )}
                                </button>
                            )}
                        </>
                    )}
                </section>

            </div>
        </section>
    );
}
