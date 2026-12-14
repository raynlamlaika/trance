import { useCallback, useEffect, useRef } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AUTH_API_BASE_URL } from "@/lib/config";

async function fetchFriendData(path, token, { body, signal }) {
  const response = await fetch(`${AUTH_API_BASE_URL}/auth${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
    credentials: "include",
    cache: "no-store",
    signal,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(data?.message || data?.error || "Could not connect to chat. Try again.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export default function useFriendRequest() {
  const { accessToken, initializeAuth } = useAuth();
  const currentToken = useRef(accessToken);
  const refreshing = useRef(null);

  useEffect(() => {
    currentToken.current = accessToken;
  }, [accessToken]);

  return useCallback(async (path, options = {}) => {
    const token = currentToken.current;
    try {
      return await fetchFriendData(path, token, options);
    } catch (error) {
      if (error.status !== 401 || options.signal?.aborted) throw error;
      if (currentToken.current && currentToken.current !== token) {
        return fetchFriendData(path, currentToken.current, options);
      }
      refreshing.current ??= initializeAuth().finally(() => { refreshing.current = null; });
      const freshToken = await refreshing.current;
      if (!freshToken || options.signal?.aborted) throw error;
      currentToken.current = freshToken;
      return fetchFriendData(path, freshToken, options);
    }
  }, [initializeAuth]);
}
