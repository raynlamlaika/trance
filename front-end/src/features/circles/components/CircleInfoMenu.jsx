import { useEffect, useRef, useState } from "react";
import { MoreVertical, Copy, Crown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { circleApi } from "./CircleApi.jsx";

const removeButtonClass = "bg-red-700 text-white hover:bg-red-600 focus-visible:border-red-400 focus-visible:ring-2 focus-visible:ring-red-400/50";

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="text-slate-400">{label}</span>
      <span className="text-right font-medium text-slate-100">{children}</span>
    </div>
  );
}

export default function CircleInfoMenu({ circle, userId, token, onChanged }) {
  const [open, setOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);
  const members = circle.members ?? [];
  const ref = useRef(null);
  const toggle = useRef(null);

  const isCreator = userId != null && String(circle.creatorId) === String(userId);
  const canRemoveMembers = isCreator && circle.status === "OPEN" && !circle.deletedAt;

  // close on outside click / Escape
  useEffect(() => {
    if (!open || memberToRemove) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, memberToRemove]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(circle.joinCode);
    } catch {
      toast.error("Couldn't copy the circle code.");
    }
  };

  const pot = Number(circle.monthlyAmount) * members.length;

  async function removeMember() {
    if (!memberToRemove || !canRemoveMembers || removing) return;
    setRemoving(true);
    try {
      await circleApi(`/${circle.id}/members/${memberToRemove.userId}`, token, { method: "DELETE" });
      toast.success(`${memberToRemove.name} was removed from the circle.`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      await onChanged();
      setRemoving(false);
      setMemberToRemove(null);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        ref={toggle}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Circle info"
        aria-expanded={open}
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
            {isCreator && circle.status === "OPEN" && (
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
            {members.map((member) => {
              const memberIsCreator = String(member.userId) === String(circle.creatorId);
              const name = member.username || `Member #${member.userId}`;
              return (
                <li key={member.id} className="flex items-center justify-between gap-2 rounded-md px-2 py-1 hover:bg-white/5">
                  <span className="flex min-w-0 items-center gap-1.5 text-slate-200">
                    {memberIsCreator && <Crown size={13} className="shrink-0 text-amber-400" />}
                    <span className="truncate">{String(member.userId) === String(userId) ? "You" : name}</span>
                  </span>
                  {member.payoutPosition != null && (
                    <span className="shrink-0 text-xs text-slate-400">turn {member.payoutPosition}</span>
                  )}
                  {canRemoveMembers && !memberIsCreator && (
                    <Button
                      type="button"
                      size="xs"
                      variant="destructive"
                      className={removeButtonClass}
                      aria-label={`Remove ${name}`}
                      onClick={() => setMemberToRemove({ userId: member.userId, name })}
                    >
                      Remove
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>

        </div>
      )}
      <Dialog
        open={Boolean(memberToRemove)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !removing) setMemberToRemove(null);
        }}
      >
        <DialogContent className="bg-surface text-foreground shadow-xl" showCloseButton={false} finalFocus={toggle}>
          <DialogTitle>Remove {memberToRemove?.name}?</DialogTitle>
          <DialogDescription>This member will lose access to the circle and its chat.</DialogDescription>
          <DialogFooter className="bg-background">
            <DialogClose render={<Button type="button" variant="outline" disabled={removing} />}>Cancel</DialogClose>
            <Button
              type="button"
              variant="destructive"
              className={removeButtonClass}
              disabled={removing || !canRemoveMembers}
              onClick={removeMember}
            >
              {removing ? "Removing…" : "Remove member"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
