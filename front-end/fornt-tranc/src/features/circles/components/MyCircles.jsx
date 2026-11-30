import { useCallback, useEffect, useState } from "react";
import { ChevronRight, MessagesSquare, Search, Users } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { circleApi } from "./CircleApi.jsx";
import CircleChat from "./CircleChat.jsx";

export default function MyCircles() {
  const { accessToken, user } = useAuth();
  const [circles, setCircles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = Number(searchParams.get("circleId"));

  const load = useCallback(() => {
    return circleApi("/circles", accessToken)
      .then((response) => setCircles(response.data || []))
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, [accessToken]);

  useEffect(() => {
    if (accessToken) load();
  }, [accessToken, load]);

  const selected = circles.find((circle) => circle.id === selectedId);

  const filteredCircles = circles.filter((circle) =>
    circle.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  if (loading) return <p className="p-4 text-muted-foreground">Loading circles…</p>;
  if (!circles.length) return <p className="p-8 text-center text-muted-foreground">Create or join a circle to start chatting.</p>;

  return (
    <div className="flex min-h-0 w-full flex-1 overflow-hidden rounded-2xl bg-surface">
      <aside className={`w-full shrink-0 flex-col md:flex md:w-64 lg:w-72 ${selected ? "hidden" : "flex"}`}>
        <h1 className="flex items-center gap-2 px-5 py-5 text-sm font-semibold text-white">
          <Users size={17} className="text-primary" />
          My circles
        </h1>
        <label className="relative mx-auto mb-3 w-[90%] shrink-0">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search circles"
            placeholder="Search circles"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-xl bg-background py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          />
        </label>
        <nav aria-label="My circles" className="space-y-2 overflow-y-auto pb-3">
          {filteredCircles.length === 0 && <p className="px-5 py-3 text-sm text-muted-foreground">No matching circles.</p>}
          {filteredCircles.map((circle) => (
            <button
              type="button"
              key={circle.id}
              onClick={() => setSearchParams({ circleId: String(circle.id) })}
              aria-current={circle.id === selectedId ? "true" : undefined}
              className={`mx-auto flex w-[90%] items-center gap-3 rounded-xl px-3 py-3 text-left ${circle.id === selectedId ? "bg-primary/15 text-foreground" : "bg-background text-foreground hover:bg-muted"}`}
            >
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/15 text-sm font-semibold text-primary">
                {circle.name.trim().slice(0, 2).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{circle.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{circle.members?.length ?? 0} members</span>
              </span>
              <ChevronRight size={14} className="shrink-0 text-muted-foreground" />
            </button>
          ))}
        </nav>
      </aside>
      {selected ? (
        <CircleChat
          key={selected.id}
          circle={selected}
          userId={user?.id}
          token={accessToken}
          onBack={() => setSearchParams({})}
          onStarted={load}
        />
      ) : (
        <div className="hidden min-w-0 flex-1 flex-col items-center justify-center gap-3 rounded-2xl bg-background p-6 md:my-2 md:mr-2 text-center text-sm text-muted-foreground md:flex">
          <MessagesSquare size={28} className="text-primary" aria-hidden="true" />
          <p>Choose a circle to open its chat.</p>
        </div>
      )}
    </div>
  );
}
