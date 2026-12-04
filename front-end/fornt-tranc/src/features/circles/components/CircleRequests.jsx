import { useEffect, useState } from "react";
import { Check, Inbox, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { circleApi } from "./CircleApi.jsx";

export default function CircleRequests() {
  const { accessToken, user } = useAuth();
  const userId = user?.id;
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    if (!accessToken || !userId) return;
    const controller = new AbortController();
    circleApi(`/requests/${userId}`, accessToken, { signal: controller.signal })
      .then(({ data }) => {
        setRequests(data || []);
        setError("");
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [accessToken, userId]);

  async function respond(request, action) {
    setPendingId(request.id);
    try {
      await circleApi(`/${request.circleId}/${action}`, accessToken, {
        method: "POST",
        body: { requestId: request.id },
      });
      setRequests((current) => current.filter(({ id }) => id !== request.id));
      toast.success(action === "accept" ? "Request accepted" : "Request declined");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setPendingId(null);
    }
  }

  return (
    <section aria-labelledby="circle-requests-heading" className="mx-auto w-full max-w-5xl px-1 py-3 sm:px-4">
      <header className="mb-6 flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/15 text-blue-300">
          <Inbox size={21} aria-hidden="true" />
        </span>
        <div>
          <h1 id="circle-requests-heading" className="text-xl font-semibold text-foreground">Circle requests</h1>
          <p className="mt-1 text-sm text-muted-foreground">Review who wants to join your circles.</p>
        </div>
      </header>

      {loading && <p role="status" className="rounded-2xl bg-background p-6 text-sm text-muted-foreground">Loading requests…</p>}
      {!loading && error && <p role="alert" className="rounded-2xl bg-background p-6 text-sm text-red-300">{error}</p>}
      {!loading && !error && requests.length === 0 && (
        <div className="rounded-2xl bg-background px-6 py-10 text-center">
          <Inbox size={24} className="mx-auto mb-3 text-blue-300" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">No pending requests</p>
        </div>
      )}
      {!loading && !error && requests.length > 0 && (
        <ul className="space-y-3">
          {requests.map((request) => (
            <li key={request.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-background p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-blue-300">
                <UserRound size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="break-words text-sm font-semibold text-foreground">{request.circle?.name || "Circle"}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Member #{request.userId} · <time dateTime={request.requestedAt}>{new Date(request.requestedAt).toLocaleString()}</time>
                </p>
              </div>
              <div className="ml-auto flex gap-2" aria-busy={pendingId === request.id}>
                <button
                  type="button"
                  onClick={() => respond(request, "reject")}
                  disabled={pendingId !== null}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-3 py-2 text-sm font-medium text-foreground hover:bg-surface disabled:opacity-50"
                >
                  <X size={15} aria-hidden="true" /> Decline
                </button>
                <button
                  type="button"
                  onClick={() => respond(request, "accept")}
                  disabled={pendingId !== null}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
                >
                  <Check size={15} aria-hidden="true" /> Accept
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
