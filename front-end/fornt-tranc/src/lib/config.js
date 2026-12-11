const browserOrigin = typeof window !== "undefined" ? window.location.origin : "";

export const PUBLIC_ORIGIN = (
  import.meta.env.VITE_PUBLIC_ORIGIN || browserOrigin
).replace(/\/+$/, "");

export const AUTH_API_BASE_URL =
  import.meta.env.VITE_AUTH_API_BASE_URL || PUBLIC_ORIGIN;

export const POOL_API_BASE_URL = `${PUBLIC_ORIGIN}/m2`;
export const NOTIFICATION_API_BASE_URL = `${PUBLIC_ORIGIN}/m5`;
export const TRUSTCIRCLE_API_BASE_URL = `${PUBLIC_ORIGIN}/trustcircle`;
export const SCHEDULER_API_BASE_URL = `${PUBLIC_ORIGIN}/m6`;
