// import { getAccessToken, setAuthTokens } from "./authStore";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function refreshAccessToken() {
  // console.log("refreshcalled........oooooo");
  try {
    const res = await fetch(`${API_URL}/token/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) return false;
    // const data = await res.json();
    // setAuthTokens({
    //   accessToken: data.accessToken,
    //   refreshToken: data.refreshToken ?? null,
    // });
    return true;
  } catch {
    return false;
  }
}

export async function apiRequest(path, { method = "GET", body, retry = true } = {}) {
  // const accessToken = getAccessToken();
  const headers = { "Content-Type": "application/json" };
  // if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  // console.log("apiRequest called........oooooo");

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
