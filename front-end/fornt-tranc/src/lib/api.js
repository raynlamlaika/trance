// import { getAccessToken, setAuthTokens } from "./authStore";

const API_URL = import.meta.env.VITE_M2_API_URL || "http://localhost:8000";
const API_REFRESH_URL = import.meta.env.VITE_API_URL 

export async function refreshAccessToken() {

  try {
    const res = await fetch(`${API_REFRESH_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) return false;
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
