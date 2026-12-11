import { config } from "../config.js";
import { HttpError, PoolRefused } from "../lib/errors.js";
import { majorString, majorToMinor } from "../lib/money.js";

const TIMEOUT_MS = 10_000;

function serviceUrl(path) {
    return `${config.POOL_SVC_URL.replace(/\/+$/, "")}${path}`;
}

async function request(method, path, body) {
    let response;

    try {
        response = await fetch(serviceUrl(path), {
            method,
            headers: body === undefined
                ? undefined
                : { "content-type": "application/json" },
            body: body === undefined ? undefined : JSON.stringify(body),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
    } catch {
        throw new HttpError(503, "Pool service unavailable");
    }

    let data;
    try {
        data = await response.json();
    } catch {
        throw new HttpError(502, "Pool service returned invalid JSON");
    }

    return { response, data };
}

function detailOf(data) {
    if (data && typeof data === "object" && "detail" in data) {
        return typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail);
    }

    return JSON.stringify(data);
}

const DUPLICATE_MARKER = "Duplicate idempotency key";

async function postMoney(path, payload) {
    const { response, data } = await request("POST", path, payload);

    if (response.ok) return;

    const detail = detailOf(data);

    if (response.status === 409 && detail.includes(DUPLICATE_MARKER)) {
        return;
    }

    if (response.status < 500) {
        throw new PoolRefused(detail);
    }

    throw new HttpError(502, `Pool service error: ${detail}`);
}

export async function getMember(userId) {
    const { response, data } = await request("GET", `/internal/v1/members/${userId}`);

    if (response.status === 404) {
        if (detailOf(data) === "Not Found") 
            throw new HttpError(502, "Pool service member endpoint is unavailable");
        return null;
    }
    if (!response.ok)
        throw new HttpError(502, `Pool service member lookup failed: ${detailOf(data)}`);
       
    try {
        if (data.member_since === null && Number(data.total_contributions) === 0) {
            return null;
        }
        if (typeof data.member_since !== "string") {
            throw new Error("member_since is missing");
        }

        // need to confirm with mohamed abt utc handling.
        const memberSince = new Date(data.member_since);

        if (Number.isNaN(memberSince.getTime())) {
            throw new Error("member_since is invalid");
        }
        
        return {
            memberSince,
            totalContributionsMinor: majorToMinor(data.total_contributions),
        };
    }
    catch (error) {
        throw new HttpError(502, `Pool service returned invalid member data: ${error.message}`);
    }
}

export async function getPoolBalance() {
    const { response, data } = await request("GET", "/internal/v1/pool");

    if (!response.ok) {
        throw new HttpError(502, `Pool service balance lookup failed: ${detailOf(data)}`);
    }

    try {
        return majorToMinor(data.available_cash_minor);
    } catch (error) {
        throw new HttpError(
            502,
            `Pool service returned an invalid balance: ${error.message}`,
        );
    }
}

export async function disburse(userId, amountMinor, loanId, username) {
    await postMoney("/internal/v1/disburse", {
        user_id: userId, username,
        amount_minor: majorString(amountMinor),
        loan_id: loanId,
        idempotency_key: `loan:${loanId}:disburse`,
    });
}

export async function repay(userId, amountMinor, loanId, installmentNo, username) {
    await postMoney("/internal/v1/repayment", {
        user_id: userId, username,
        amount_minor: majorString(amountMinor),
        principal_minor: majorString(amountMinor),
        loan_id: loanId,
        idempotency_key: `loan:${loanId}:installment:${installmentNo}`,
    });
}