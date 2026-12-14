import { AUTH_API_BASE_URL, POOL_API_BASE_URL } from "./config";

export { AUTH_API_BASE_URL };

const API_URL = POOL_API_BASE_URL;

export async function refreshAccessToken() {

  try {
    const res = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    // if (!res.ok) return false;
    if (res.status !== 200) return false;
    return true;
  } catch {
    return false;
  }
}

export async function apiRequest(path, { method = "GET", body, retry = true } = {}) {

  const headers = { "Content-Type": "application/json" };

  const res = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && retry) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return apiRequest(path, { method, body, retry: false });
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `Request failed with status ${res.status}`);
  }

  return res.json();
}
