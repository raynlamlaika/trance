import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarClock,
  ChevronRight,
  Play,
  RefreshCw,
  Users,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getMyCircles, resumeCircle } from "./schedulerApi";

const STATUS = {
  active: {
    label: "Active",
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  },
  paused: {
    label: "Paused",
    className: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  },
  suspended: {
    label: "Suspended",
    className: "border-rose-500/20 bg-rose-500/10 text-rose-400",
  },
  completed: {
    label: "Completed",
    className: "border-sky-500/20 bg-sky-500/10 text-sky-400",
  },
};

function parseDate(value) {
  if (!value) return null;
  const hasTime = value.includes("T");
  const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);
  const date = new Date(hasTime && !hasZone ? `${value}Z` : value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function nextTurnAt(circle) {
  if (circle.status === "completed" || circle.status === "suspended") return null;
  const last = parseDate(circle.last_turn_at);
  const days = Number(circle.cycle_time_days);
  if (!last || !Number.isFinite(days)) return null;
  return new Date(last.getTime() + days * 86_400_000);
}

function formatDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatAmount(circle) {
  const amount = Number(circle.amount_minor);
  return `${Number.isFinite(amount) ? amount.toFixed(2) : "0.00"} ${
    circle.currency || "MLC"
  }`;
}

function StatusPill({ status }) {
  const meta = STATUS[status] ?? {
    label: status || "Unknown",
    className: "border-border bg-muted text-muted-foreground",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

function DetailRow({ label, children }) {
  return (
    <div className="rounded-xl bg-surface p-3">
      <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-foreground">{children}</dd>
    </div>
  );
}

function CircleDetails({ circle, currentUserId, onBack, onResume, resuming }) {
  const completed = circle.status === "completed";
  const memberCount = circle.member_ids?.length ?? 0;
  const turn =
    completed || !memberCount
      ? "—"
      : `${circle.current_turn + 1} of ${memberCount}`;
  const nextCollector = completed ? "—" : circle.current_turn_name || "—";

  return (
    <article className="rounded-xl bg-background p-4 sm:p-5">
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to scheduled circles"
          className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-lg font-semibold text-white">
              {circle.name}
            </h2>
            <StatusPill status={circle.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Created by {circle.creator_name || "Unknown"}
          </p>
        </div>
      </div>

      {circle.status === "paused" && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
          <p className="min-w-0 flex-1">
            Paused: {circle.pause_reason || "Paused by the scheduler."}
          </p>
          {circle.creator_id === currentUserId ? (
            <button
              type="button"
              onClick={onResume}
              disabled={resuming}
              aria-busy={resuming}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-60"
            >
              <Play size={13} aria-hidden="true" />
              {resuming ? "Resuming…" : "Resume"}
            </button>
          ) : (
            <span className="shrink-0 text-xs text-amber-300/80">
              Only the creator can resume
            </span>
          )}
        </div>
      )}

      {circle.status === "suspended" && (
        <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
          Suspended: {circle.suspend_reason || "Suspended by the scheduler."}
        </div>
      )}

      <dl className="mt-4 grid gap-2 sm:grid-cols-2">
        <DetailRow label="Members">{memberCount}</DetailRow>
        <DetailRow label="Creator">
          {circle.creator_name || "Unknown"}
        </DetailRow>
        <DetailRow label="Rounds">
          {circle.current_round} of {circle.rounds}
        </DetailRow>
        <DetailRow label="Amount">{formatAmount(circle)}</DetailRow>
        <DetailRow label="Current turn">{turn}</DetailRow>
        <DetailRow label="Next collector">{nextCollector}</DetailRow>
        <DetailRow label="Cycle">{circle.cycle_time_days} days</DetailRow>
        <DetailRow label="Last turn">
          {formatDate(parseDate(circle.last_turn_at))}
        </DetailRow>
        <DetailRow label="Next turn">{formatDate(nextTurnAt(circle))}</DetailRow>
      </dl>

      <div className="mt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Members
        </h3>
        <ul className="mt-2 space-y-1.5">
          {(circle.member_usernames ?? []).map((name, index) => {
            const memberId = circle.member_ids?.[index];
            const isCreator = memberId === circle.creator_id;
            const isYou = memberId === currentUserId;
            return (
              <li
                key={`${memberId}-${name}`}
                className="flex items-center gap-2 rounded-lg bg-surface px-3 py-2 text-sm text-foreground"
              >
                <Users
                  size={14}
                  className="shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate">{name}</span>
                {isCreator && (
                  <span className="text-xs text-amber-300">Creator</span>
                )}
                {isYou && <span className="text-xs text-primary">You</span>}
              </li>
            );
          })}
          {!circle.member_usernames?.length && (
            <li className="text-sm text-muted-foreground">No members.</li>
          )}
        </ul>
      </div>
    </article>
  );
}

export default function SchedulerCircles() {
  const { user } = useAuth();
  const [circles, setCircles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [resumingId, setResumingId] = useState(null);

  const load = useCallback(async (signal) => {
    try {
      const data = await getMyCircles({ signal });
      setCircles(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function resume(circleId) {
    setResumingId(circleId);
    try {
      const updated = await resumeCircle(circleId);
      setCircles((current) =>
        current.map((circle) => (circle.id === updated.id ? updated : circle)),
      );
      setError("");
    } catch (err) {
      await load();
      setError(err.message);
    } finally {
      setResumingId(null);
    }
  }

  const selected = circles.find((circle) => circle.id === selectedId);

  return (
    <div className="w-full">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-base font-semibold text-white">
            <CalendarClock size={18} className="text-primary" />
            Scheduled circles
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Circles handed off to the turn scheduler.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={refreshing || loading}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </header>

      {loading ? (
        <div className="grid gap-3 lg:grid-cols-[280px_1fr]">
          <div className="space-y-2">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-16 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="hidden h-64 w-full rounded-xl lg:block" />
        </div>
      ) : !circles.length && error ? (
        <div className="rounded-xl bg-background p-6 text-center">
          <p className="text-sm text-red-400">{error}</p>
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="mt-3 text-sm text-primary underline disabled:opacity-50"
          >
            {refreshing ? "Retrying…" : "Try again"}
          </button>
        </div>
      ) : !circles.length ? (
        <div className="rounded-xl bg-background p-8 text-center text-sm text-muted-foreground">
          No scheduled circles yet. Circles appear here after they are handed off
          to the scheduler.
        </div>
      ) : (
        <>
          {error && (
            <p
              role="alert"
              className="mb-3 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400"
            >
              {error}
            </p>
          )}
          <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
            <aside className={selected ? "hidden lg:block" : "block"}>
              <nav aria-label="Scheduled circles" className="space-y-2">
                {circles.map((circle) => {
                  const isSelected = circle.id === selectedId;
                  const isResuming = resumingId === circle.id;
                  return (
                    <div key={circle.id} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedId(circle.id)}
                        aria-current={isSelected ? "true" : undefined}
                        className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-3 text-left ${
                          isSelected
                            ? "bg-primary/15 text-foreground"
                            : "bg-background text-foreground hover:bg-muted"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/15 text-sm font-semibold text-primary"
                        >
                          {circle.name.trim().slice(0, 2).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {circle.name}
                          </span>
                          <span className="mt-0.5 flex items-center gap-2">
                            <StatusPill status={circle.status} />
                            <span className="text-xs text-muted-foreground">
                              Round {circle.current_round}/{circle.rounds}
                            </span>
                          </span>
                        </span>
                        <ChevronRight
                          size={15}
                          className="shrink-0 text-muted-foreground"
                        />
                      </button>
                      {circle.status === "paused" && (
                        <button
                          type="button"
                          onClick={() => resume(circle.id)}
                          disabled={isResuming}
                          aria-busy={isResuming}
                          aria-label={`Resume ${circle.name}`}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/15 px-2.5 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-60"
                        >
                          <Play size={13} aria-hidden="true" />
                          {isResuming ? "…" : "Resume"}
                        </button>
                      )}
                    </div>
                  );
                })}
              </nav>
            </aside>

            <section
              className={selected ? "block" : "hidden lg:block"}
              aria-live="polite"
            >
              {selected ? (
                <CircleDetails
                  circle={selected}
                  currentUserId={user?.id}
                  onBack={() => setSelectedId(null)}
                  onResume={() => resume(selected.id)}
                  resuming={resumingId === selected.id}
                />
              ) : (
                <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl bg-background p-6 text-center text-sm text-muted-foreground">
                  <Users size={26} className="text-primary" aria-hidden="true" />
                  <p>Select a circle to see its schedule.</p>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
