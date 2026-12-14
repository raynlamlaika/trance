import { useEffect, useState } from "react";
import { ChevronRight, MessagesSquare, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { DEFAULT_AVATAR_URL } from "@/features/auth/defaultAvatar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import useFriendRequest from "../hooks/useFriendRequest";
import FriendConversation from "./FriendConversation";

export default function FriendChat() {
  const { user } = useAuth();
  return <FriendChatDirectory key={user.id} userId={user.id} />;
}

function FriendChatDirectory({ userId }) {
  const request = useFriendRequest();
  const [searchParams, setSearchParams] = useSearchParams();
  const [friends, setFriends] = useState([]);
  const [search, setSearch] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    request("/friends/list", { signal: controller.signal })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Could not load friends.");
        if (!controller.signal.aborted) setFriends(data);
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt, request]);

  const selectedId = searchParams.get("friendId");
  const selected = friends.find((friend) => String(friend.id) === selectedId);
  const filteredFriends = friends.filter((friend) => friend.username.toLowerCase().includes(search.trim().toLowerCase()));

  function clearSelection() {
    setSearchParams({}, { replace: true });
  }

  function retry() {
    setLoading(true);
    setError("");
    setAttempt((current) => current + 1);
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-2xl bg-surface">
      <aside className={`w-full shrink-0 flex-col md:flex md:w-64 lg:w-72 ${selected ? "hidden" : "flex"}`}>
        <h1 className="flex items-center gap-2 px-5 py-5 text-sm font-semibold text-white">
          <MessagesSquare size={17} className="text-primary" aria-hidden="true" />
          Chats
        </h1>
        <label className="relative mx-auto mb-3 w-[90%] shrink-0">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search friends to chat with"
            placeholder="Search friends"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-xl bg-background py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          />
        </label>
        <div className="min-h-0 flex-1 overflow-y-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {loading && <p role="status" className="px-5 py-3 text-sm text-muted-foreground">Loading friends…</p>}
          {error && (
            <div className="px-5 py-3 text-sm">
              <p role="alert" className="text-red-300">{error}</p>
              <button type="button" onClick={retry} className="mt-2 text-primary underline">Retry</button>
            </div>
          )}
          {!loading && !error && selectedId && !selected && (
            <p role="status" className="px-5 py-3 text-sm text-muted-foreground">Choose a friend to open a chat.</p>
          )}
          {!loading && !error && !friends.length && (
            <Link to="/social/friends" className="block px-5 py-3 text-sm text-primary underline">Find friends to start a chat</Link>
          )}
          {!!friends.length && !filteredFriends.length && <p className="px-5 py-3 text-sm text-muted-foreground">No matching friends.</p>}
          <nav aria-label="Friend chats" className="space-y-2">
            {filteredFriends.map((friend) => (
              <button
                key={friend.id}
                type="button"
                onClick={() => setSearchParams({ friendId: String(friend.id) })}
                aria-current={friend.id === selected?.id ? "true" : undefined}
                className={`mx-auto flex w-[90%] items-center gap-3 rounded-xl px-3 py-3 text-left text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${friend.id === selected?.id ? "bg-primary/15" : "bg-background hover:bg-muted"}`}
              >
                <img src={friend.avatar_url || DEFAULT_AVATAR_URL} alt="" className="size-9 shrink-0 rounded-full object-cover" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{friend.username}</span>
                <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              </button>
            ))}
          </nav>
        </div>
      </aside>
      {selected ? (
        <FriendConversation key={selected.id} friend={selected} userId={userId} request={request} onBack={clearSelection} />
      ) : (
        <div className="hidden min-w-0 flex-1 flex-col items-center justify-center gap-3 rounded-2xl bg-background p-6 text-center text-sm text-muted-foreground md:my-2 md:mr-2 md:flex">
          <MessagesSquare size={28} className="text-primary" aria-hidden="true" />
          <p>Choose a friend to start a chat.</p>
        </div>
      )}
    </div>
  );
}
