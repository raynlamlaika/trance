

const API_URL = import.meta.env.VITE_POOL_API_URL ?? "http://localhost:8000";

async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `Request failed with status ${res.status}`);
  }

  return res.json();
}

export function getPoolSummary() {
  return request("/api/v1/pool");
}

export function contributePool(amount) {
  return request("/api/v1/pool/contribute", {
    method: "POST",
    body: {
      amount: Number(amount),
      idempotency_key: crypto.randomUUID(),
    },
  });
}

export function requestWithdrawal(amount) {
  return request("/api/v1/pool/withdrawal", {
    method: "POST",
    body: {
      amount: Number(amount),
      idempotency_key: crypto.randomUUID(),
    },
  });
}

export function getContributions(skip = 0, limit = 10) {
  return request(`/api/v1/pool/contribute?skip=${skip}&limit=${limit}`);
}

export function getWithdrawals(skip = 0, limit = 10) {
  return request(`/api/v1/pool/withdrawal?skip=${skip}&limit=${limit}`);
}
