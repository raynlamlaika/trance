import { useEffect, useRef, useState } from "react";
import { LogOut, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import CircleEditDialog from "./CircleEditDialog.jsx";
import { circleApi } from "./CircleApi.jsx";

const actions = {
  start: {
    title: "Start this circle?",
    description: "Starting locks membership and begins the payout schedule.",
    confirm: "Confirm start",
  },
  leave: {
    title: "Quit this circle?",
    description: "The circle will be removed from your Circles and Chats lists.",
    confirm: "Quit circle",
  },
  delete: {
    title: "Delete this circle?",
    description: "Members will be notified, and existing chat history will become read-only.",
    confirm: "Delete circle",
  },
};

const actionClass = "inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold disabled:opacity-40 aria-disabled:opacity-40 aria-disabled:cursor-not-allowed";
const green = "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25";
const red = "bg-red-500/15 text-red-300 hover:bg-red-500/25";

export default function CircleActions({ circle, userId, token, onChanged, onLeft }) {
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const dialog = useRef(null);
  const owner = String(circle.creatorId) === String(userId);
  const open = circle.status === "OPEN";
  const pending = circle.status === "STARTING";
  const started = circle.status === "ACTIVE" || circle.status === "CLOSED";
  const full = circle.maxMembers >= 2 && circle.members?.length === circle.maxMembers;

  useEffect(() => {
    if (action && !dialog.current.open) dialog.current.showModal();
  }, [action]);

  function choose(nextAction) {
    if (started) {
      toast.error("This action is unavailable because the circle has already started.");
      return;
    }
    if (!open && !(pending && nextAction === "start")) return;
    if (nextAction === "start" && !full && !pending) {
      toast.error("All member slots must be filled before starting.");
      return;
    }
    setAction(nextAction);
  }

  async function confirm() {
    if (!action || busy) return;
    setBusy(true);
    try {
      if (action === "start") {
        const { data } = await circleApi(`/${circle.id}/start`, token, {
          method: "POST",
          body: { startedAt: new Date().toISOString() },
        });
        if (data?.schedulerStatus === "paused") toast.warning("Circle started. Payouts are paused.");
        else toast.success("Circle started");
      } else if (action === "leave") {
        await circleApi(`/${circle.id}/leave`, token, { method: "POST" });
        toast.success("You left the circle");
        onLeft();
      } else {
        await circleApi(`/${circle.id}`, token, { method: "DELETE" });
        toast.success("Circle deleted");
      }
      dialog.current?.close();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
      await onChanged();
    }
  }

  const details = action ? actions[action] : null;
  return (
    <>
      {owner && open && <CircleEditDialog circle={circle} token={token} onChanged={onChanged} />}
      {owner && (
        <button
          type="button"
          className={`${actionClass} ${green}`}
          disabled={busy}
          aria-disabled={!pending && (!open || !full)}
          title={full || pending ? undefined : "All member slots must be filled before starting"}
          onClick={() => choose("start")}
        >
          <Play size={13} aria-hidden="true" /> {pending ? "Retry start" : "Start"}
        </button>
      )}
      <button type="button" className={`${actionClass} ${red}`} disabled={busy} aria-disabled={!open} onClick={() => choose(owner ? "delete" : "leave")}>
          {owner ? <Trash2 size={13} aria-hidden="true" /> : <LogOut size={13} aria-hidden="true" />}
          {owner ? "Delete" : "Quit"}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="circle-action-title"
        aria-describedby="circle-action-description"
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-border bg-surface p-5 text-foreground shadow-xl backdrop:bg-black/60"
        onCancel={(event) => { if (busy) event.preventDefault(); }}
        onClose={() => setAction(null)}
      >
        {details && (
          <>
            <h3 id="circle-action-title" className="font-semibold">{details.title}</h3>
            <p id="circle-action-description" className="mt-2 text-sm text-muted-foreground">{details.description}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" disabled={busy} onClick={() => dialog.current.close()} className={`${actionClass} border border-border`}>
                Cancel
              </button>
              <button type="button" disabled={busy} onClick={confirm} className={`${actionClass} ${action === "start" ? green : red}`}>
                {busy ? "Working…" : details.confirm}
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
