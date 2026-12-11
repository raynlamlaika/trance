import { refreshAccessToken } from "@/lib/api";
import { SCHEDULER_API_BASE_URL } from "@/lib/config";

const BASE = SCHEDULER_API_BASE_URL;

async function schedulerRequest(path, { method = "GET", signal, retry = true } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: "include",
    signal,
  });

  if (res.status === 401 && retry && (await refreshAccessToken())) {
    return schedulerRequest(path, { method, signal, retry: false });
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail ?? `Request failed (${res.status})`);
  return data;
}

export function getMyCircles({ signal } = {}) {
  return schedulerRequest("/api/v1/circles/me", { signal });
}

export function resumeCircle(circleId, { signal } = {}) {
  return schedulerRequest(`/api/v1/circles/${circleId}/resume`, {
    method: "POST",
    signal,
  });
}
