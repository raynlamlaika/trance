import { refreshAccessToken } from "@/lib/api";

// const BASE = import.meta.env.VITE_SCHEDULER_API_URL || "/m6";
const BASE = `http://${window.location.hostname}:8080/m6`;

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
