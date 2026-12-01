import { apiRequest } from "@/lib/api";
export const request = apiRequest;
// export async function request(path, { method = "GET", body } = {}) {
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
// //   console.log("request")
//   return res.json();
// }

export function getWalletBalance() {
    // console.log("get wallet")
    return request("/api/v1/wallet");
}

export function topupWallet(amount, idem_key){
    return request("/api/v1/wallet/topup", {
        method : "POST",
        body : {
            amount: Number(amount),
            idempotency_key: idem_key,
        }
    });
}

export function transferWallet(to_user_id, amount, idem_key){
    return request("/api/v1/wallet/transfer", {
        method : "POST",
        body : {
            to_user_id: Number(to_user_id),
            amount: Number(amount),
            idempotency_key: idem_key,
        }
    });
}

export function getWalletTransactions(skip = 0, limit = 10, type = "ALL", order = "DESC"){
    return request(`/api/v1/wallet/transactions?skip=${skip}&limit=${limit}&type=${type}&order=${order}`);
}

export function getWalletTxCount() {
    return request("/api/v1/wallet/count_wallet_tx");
}


