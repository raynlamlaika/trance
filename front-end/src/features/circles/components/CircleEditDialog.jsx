import { useId, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { circleApi } from "./CircleApi.jsx";

export default function CircleEditDialog({ circle, token, onChanged }) {
  const dialog = useRef(null);
  const titleId = useId();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function openDialog() {
    setName(circle.name);
    setError("");
    dialog.current.showModal();
  }

  async function save(event) {
    event.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    setError("");
    try {
      await circleApi(`/${circle.id}`, token, { method: "PATCH", body: { name: name.trim() } });
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
      return;
    }
    setBusy(false);
    dialog.current.close();
    toast.success("Circle renamed");
    await onChanged();
  }

  return (
    <>
      <button type="button" onClick={openDialog}
        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border px-2 py-1.5 text-xs font-semibold hover:bg-muted">
        <Pencil size={13} aria-hidden="true" /> Rename circle
      </button>
      <dialog ref={dialog} aria-labelledby={titleId}
        onCancel={(event) => { if (busy) event.preventDefault(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-border bg-surface p-5 text-foreground backdrop:bg-black/60">
        <form className="space-y-3" onSubmit={save}>
          <h3 id={titleId} className="font-semibold">Rename circle</h3>
          <label className="block text-sm">Circle name
            <input className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
              name="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required disabled={busy} />
          </label>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" disabled={busy} onClick={() => dialog.current.close()} className="rounded-lg border border-border px-3 py-2 text-sm">Cancel</button>
            <button type="submit" disabled={busy || !name.trim() || name.trim() === circle.name} className="rounded-lg bg-primary px-3 py-2 text-sm text-white">{busy ? "Saving…" : "Save name"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
