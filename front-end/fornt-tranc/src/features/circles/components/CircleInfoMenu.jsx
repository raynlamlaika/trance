import { useEffect, useRef, useState } from "react";
import { MoreVertical, Copy, Crown } from "lucide-react";
import { toast } from "sonner";

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="text-slate-400">{label}</span>
      <span className="text-right font-medium text-slate-100">{children}</span>
    </div>
  );
}

export default function CircleInfoMenu({ circle, userId }) {
  const [open, setOpen] = useState(false);
  const members = circle.members ?? [];
  const ref = useRef(null);

  const isAdmin = String(circle.creatorId) === String(userId);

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

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(circle.joinCode);
    } catch {
      toast.error("Couldn't copy the circle code.");
    }
  };

  const pot = Number(circle.monthlyAmount) * members.length;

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
            <Row label="Description">{circle.description || "—"}</Row>
            <Row label="Amount per member">{Number(circle.monthlyAmount).toLocaleString()}</Row>
            <Row label="Payment period">{circle.cycleTimeDays ? `Every ${circle.cycleTimeDays} days` : "—"}</Row>
            <Row label="Rounds">{circle.NumberOfRounds}</Row>
            <Row label="Members">
              {members.length} / {circle.maxMembers ?? "—"}
            </Row>
            <Row label="Pot per round">{pot.toLocaleString()}</Row>
            <Row label="Start date">
              {circle.startedAt && circle.status !== "STARTING"
                ? new Date(circle.startedAt).toLocaleDateString()
                : "Not set yet"}
            </Row>
            {isAdmin && circle.status === "OPEN" && (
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
                  {String(m.userId) === String(userId) ? "You" : m.username || `Member #${m.userId}`}
                </span>
                {m.payoutPosition != null && (
                  <span className="text-xs text-slate-400">turn {m.payoutPosition}</span>
                )}
                {isAdmin && circle.status === "OPEN" && m.userId !== circle.creatorId && (
                  <button type="button" disabled className="rounded border border-white/10 px-2 py-1 text-xs text-red-300 opacity-60">
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>

        </div>
      )}
    </div>
  );
}
