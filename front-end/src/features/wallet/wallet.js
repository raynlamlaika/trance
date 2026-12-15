import { apiDownload, apiRequest } from "@/lib/api";
export const request = apiRequest;

export function getWalletBalance() {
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

export function getWalletTransactions(skip = 0, limit = 10, type = "ALL", order = "DESC"){
    return request(`/api/v1/wallet/transactions?skip=${skip}&limit=${limit}&type=${type}&order=${order}`);
}

export function getWalletTxCount() {
    return request("/api/v1/wallet/count_wallet_tx");
}

export function exportWalletTransactions({ days = 7, type = "ALL" } = {}) {
    return apiDownload(
        `/api/v1/wallet/transactions/export?range=${days}&type=${encodeURIComponent(type)}`,
        "WalletTransactions.csv"
    );
}


