const BASE =
  import.meta.env.VITE_TRUSTCIRCLE_API_URL ||
  (import.meta.env.DEV ? `http://${window.location.hostname}:8080` : "/m4");

export function circleChatSocket() {
  const url = new URL(`${BASE}/trustcircle/chat/ws`, window.location.href);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return new WebSocket(url);
}

// NOTE: the backend often answers HTTP 200 with { success: false, error }
// (see startTrustCircle / listMyTrustCircles), so we check both.
export async function circleApi(path, token, { method = "GET", body, signal } = {}) {
  const res = await fetch(`${BASE}/trustcircle${path}`, {
    method,
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

// OPEN = not started, ACTIVE = started, CLOSED = finished (per schema.prisma)
export function statusLabel(status) {
  if (status === "OPEN") return "Not started yet";
  if (status === "STARTING") return "Awaiting scheduler confirmation";
  if (status === "ACTIVE") return "Started";
  if (status === "CLOSED") return "Closed";
  return status ?? "—";
}
