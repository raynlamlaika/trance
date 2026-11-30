import { useEffect, useRef, useState } from "react";
import { MoreVertical, Copy, Crown, Play, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { circleApi, statusLabel } from "./CircleApi.jsx";

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="text-slate-400">{label}</span>
      <span className="text-right font-medium text-slate-100">{children}</span>
    </div>
  );
}

export default function CircleInfoMenu({ circle, userId, token, onStarted }) {
  const [open, setOpen] = useState(false);
  const [members, setMembers] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [starting, setStarting] = useState(false);
  const ref = useRef(null);

  const isAdmin = circle.creatorId === userId;
  const canStart = circle.status === "OPEN";

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // load members each time the menu opens
  useEffect(() => {
    if (!open) return;
    setConfirming(false);
    circleApi(`/${circle.id}/members`, token)
      .then((r) => setMembers(r.data || []))
      .catch((e) => toast.error(e.message));
  }, [open, circle.id, token]);

  async function handleStart() {
    setStarting(true);
    try {
      // join order = payout order (change here if you want shuffle / admin-picked order)
      const ordered = [...members].sort((a, b) => new Date(a.joinedAt) - new Date(b.joinedAt));
      await circleApi(`/${circle.id}/start`, token, {
        method: "POST",
        body: {
          membersOrderd: ordered.map((m) => m.id),
          members: ordered.map((m) => ({ id: m.id, userId: m.userId })),
        },
      });
      toast.success("Circle started");
      setConfirming(false);
      setOpen(false);
      onStarted?.();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setStarting(false);
    }
  }

  const copyCode = () => {
    navigator.clipboard?.writeText(circle.joinCode);
    toast.success("Circle code copied");
  };

  const pot = Number(circle.monthlyAmount) * (circle.members?.length ?? members.length);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Circle info"
        className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
      >
        <MoreVertical size={18} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 max-h-[calc(100dvh-12rem)] w-80 max-w-[calc(100vw-4rem)] overflow-y-auto rounded-xl border border-white/10 bg-[#0f1523] p-4 shadow-2xl">
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-blue-400">
            Circle info
          </h4>
          <div className="divide-y divide-white/5">
            <Row label="Name">{circle.name}</Row>
            <Row label="Status">{statusLabel(circle.status)}</Row>
            <Row label="Description">{circle.description || "—"}</Row>
            <Row label="Amount per member">{Number(circle.monthlyAmount).toLocaleString()}</Row>
            <Row label="Payment period">{circle.paymentPeriod || "—"}</Row>
            <Row label="Rounds">{circle.NumberOfRounds}</Row>
            <Row label="Members">
              {(circle.members?.length ?? members.length)} / {circle.maxMembers ?? "—"}
            </Row>
            <Row label="Pot per round">{pot.toLocaleString()}</Row>
            <Row label="Planned start">
              {circle.startDate ? new Date(circle.startDate).toLocaleDateString() : "—"}
            </Row>
            {isAdmin && (
              <Row label="Circle code">
                <button onClick={copyCode} className="inline-flex items-center gap-1.5 font-mono tracking-widest hover:text-blue-400">
                  {circle.joinCode} <Copy size={13} />
                </button>
              </Row>
            )}
          </div>

          {/* members */}
          <h4 className="mb-1 mt-4 text-xs font-semibold uppercase tracking-wider text-blue-400">
            Members
          </h4>
          <ul className="max-h-32 space-y-1 overflow-y-auto pr-1 text-sm">
            {members.map((m) => (
              <li key={m.id} className="flex items-center justify-between rounded-md px-2 py-1 hover:bg-white/5">
                <span className="flex items-center gap-1.5 text-slate-200">
                  {m.userId === circle.creatorId && <Crown size={13} className="text-amber-400" />}
                  {m.userId === userId ? "You" : `Member #${m.userId}`}
                </span>
                {m.payoutPosition != null && (
                  <span className="text-xs text-slate-400">turn {m.payoutPosition}</span>
                )}
              </li>
            ))}
          </ul>

          {/* admin only: set status */}
          {isAdmin && (
            <div className="mt-4 border-t border-white/10 pt-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-400">Set status</p>

              {!canStart ? (
                <p className="text-sm text-slate-400">
                  Circle already started — settings are locked.
                </p>
              ) : !confirming ? (
                <button
                  onClick={() => setConfirming(true)}
                  disabled={members.length < 2}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Play size={14} /> Start circle
                </button>
              ) : (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
                  <p className="mb-2 flex items-start gap-2 text-amber-200">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                    This can't be undone. Once started, nobody can join and you can't change anything about the circle.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setConfirming(false)}
                      className="flex-1 rounded-md border border-white/15 px-3 py-1.5 text-slate-200 hover:bg-white/10"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleStart}
                      disabled={starting}
                      className="flex-1 rounded-md bg-primary px-3 py-1.5 font-semibold text-white hover:bg-blue-600 disabled:opacity-60"
                    >
                      {starting ? "Starting…" : "Confirm start"}
                    </button>
                  </div>
                </div>
              )}
              {canStart && members.length < 2 && (
                <p className="mt-2 text-xs text-slate-500">Needs at least 2 members to start.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}