// import { getAccessToken, setAuthTokens } from "./authStore";

const API_URL =  `http://${window.location.hostname}:8080/m2`;
// export const AUTH_API_BASE_URL =
//   import.meta.env.VITE_API_URL ||
//   (import.meta.env.DEV
//     ? `http://${window.location.hostname}:3000`
//     : window.location.origin);

export const AUTH_API_BASE_URL = window.location.origin;

export async function refreshAccessToken() {

  try {
    const res = await fetch(`${AUTH_API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    // console.log(`refreshAccessToken response: ${res.status}`);
    if (!res.ok) return false;
    return true;
  } catch {
    // console.error("Error refreshing access token");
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
      // console.log(`Access token expired, refreshing...  retrying request to ${path} rety = ${retry}`);

  if (res.status === 401 && retry) {
    console.log(`in retry`);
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
