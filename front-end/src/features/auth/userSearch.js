import { AUTH_API_BASE_URL } from "@/lib/api";

export async function searchUsers(query, { accessToken, signal } = {}) {
  const normalizedQuery = query.trim();
  if (normalizedQuery.length < 2) return [];

  const response = await fetch(
    `${AUTH_API_BASE_URL}/auth/users/search?q=${encodeURIComponent(normalizedQuery)}`,
    {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      credentials: "include",
      signal,
    }
  );
  const data = await response.json().catch(() => null);

  if (!response.ok || !Array.isArray(data)) {
    throw new Error(data?.message || "Failed to search users.");
  }

  return data;
}