import { TRUSTCIRCLE_API_BASE_URL } from "@/lib/config";

export function circleChatSocket() {
  const url = new URL(`${TRUSTCIRCLE_API_BASE_URL}/chat/ws`, window.location.href);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return new WebSocket(url);
}

// NOTE: the backend often answers HTTP 200 with { success: false, error }
// (see startTrustCircle / listMyTrustCircles), so we check both.
export async function circleApi(path, token, { method = "GET", body, signal } = {}) {
  const res = await fetch(`${TRUSTCIRCLE_API_BASE_URL}${path}`, {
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

export async function getPublicCreatedTrustCircles(userId, signal) {
  const response = await fetch(
    `${TRUSTCIRCLE_API_BASE_URL}/users/${encodeURIComponent(userId)}/created-circles`,
    { signal }
  );
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.error || data.message || `Request failed (${response.status})`);
  }

  return data.data ?? [];
}

// OPEN = not started, ACTIVE = started, CLOSED = finished (per schema.prisma)
export function statusLabel(status) {
  if (status === "OPEN") return "Not started yet";
  if (status === "STARTING") return "Awaiting scheduler confirmation";
  if (status === "ACTIVE") return "Started";
  if (status === "CLOSED") return "Closed";
  return status ?? "—";
}
