const API_BASE_URL_LOANS = `${window.location.origin}/api/v1/loans`;

function errorMessage(detail, status) {
  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => `${item.loc[item.loc.length - 1]}: ${item.msg}`)
      .join(", ");
  }

  return `Request failed with status ${status}`;
}

async function request(path, token, { method = "GET", body } = {}) {
  const response = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(errorMessage(error.detail, response.status));
  }

  return response.json();
}

export function getEligibility(token) {
  return request(`${API_BASE_URL_LOANS}/eligibility`, token);
}

export function applyForLoan(token, { amount, installments, purpose, idempotencyKey }) {
  return request(`${API_BASE_URL_LOANS}/apply`, token, {
    method: "POST",
    body: {
      amount: Number(amount),
      installments: Number(installments),
      purpose: purpose || null,
      idempotency_key: idempotencyKey,
    },
  });
}

export function getLoans(token, skip = 0, limit = 10) {
  return request(`${API_BASE_URL_LOANS}?skip=${skip}&limit=${limit}`, token);
}

export function getLoan(token, loanId) {
  return request(`${API_BASE_URL_LOANS}/${loanId}`, token);
}

export function repayLoan(token, loanId, idempotencyKey) {
  return request(`${API_BASE_URL_LOANS}/${loanId}/repay`, token, {
    method: "POST",
    body: { idempotency_key: idempotencyKey },
  });
}