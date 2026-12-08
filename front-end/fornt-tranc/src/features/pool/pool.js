import { apiRequest as request } from "@/lib/api";

// async function request(path, { method = "GET", body } = {}) {
//   const res = await fetch(`${API_URL}${path}`, {
//     method,
//     credentials: "include",
//     headers: { "Content-Type": "application/json" },
//     body: body ? JSON.stringify(body) : undefined,
//   });

//   if (!res.ok) {
//     const err = await res.json().catch(() => ({}));
//     throw new Error(err.detail ?? `Request failed with status ${res.status}`);
//   }

//   return res.json();
// }



export function getPoolSummary() {
  return request("/api/v1/pool");
}

export function contributePool(amount, idem_key) {
  return request("/api/v1/pool/contribute", {
    method: "POST",
    body: {
      amount: Number(amount),
      idempotency_key: idem_key,
    },
  });
}

export function requestWithdrawal(amount, idem_key) {
  return request("/api/v1/pool/withdrawal", {
    method: "POST",
    body: {
      amount: Number(amount),
      idempotency_key: idem_key,
    },
  });
}

export function getContributions(skip = 0, limit = 10, type = "ALL", order = "DESC") {
  return request(`/api/v1/pool/contribute?skip=${skip}&limit=${limit}&type=${type}&order=${order}`);
}

export function getWithdrawals(skip = 0, limit = 10, type = "ALL", order = "DESC") {
  return request(`/api/v1/pool/withdrawal?skip=${skip}&limit=${limit}&type=${type}&order=${order}`);
}

export function getAdminPoolHistory(skip = 0, limit = 50, order = "DESC", type = "ALL", search = "") {
  const searchParam = encodeURIComponent(search);
  return request(`/api/v1/admin/pool/history?skip=${skip}&limit=${limit}&order=${order}&type=${type}&search=${searchParam}`);
}

export function getQueuedWithdrawals(skip = 0, limit = 50, order = "DESC") {
  return request(`/api/v1/admin/withdrawals/queued?skip=${skip}&limit=${limit}&order=${order}`);
}

export function getQueuedWithdrawalsCount() {
  return request(`/api/v1/admin/withdrawals/queued/count`);
}

export function rejectWithdrawal(withdrawal_id) {
  return request(`/api/v1/admin/withdrawals/${withdrawal_id}/reject`, {
    method: "POST",
  });
}

export function settleQueuedWithdrawals() {
  return request(`/api/v1/admin/settle`, { method: "POST" });
}

export function getPoolTxCount() {
  return request(`/api/v1/pool/count_pool_tx`);
}
