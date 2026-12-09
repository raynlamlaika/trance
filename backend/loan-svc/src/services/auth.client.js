import { config } from "../config.js";

const TIMEOUT_MS = 5_000;

export async function getActiveAdminIds() {
    const response = await fetch(
        `${config.AUTH_BASE_URL.replace(/\/+$/, "")}/internal/admins/ids`,
        { signal: AbortSignal.timeout(TIMEOUT_MS) },
    );

    if (!response.ok) {
        throw new Error("Could not get active admins from Auth");
    }

    const data = await response.json();

    if (!Array.isArray(data.admin_ids)) {
        throw new Error("Auth returned an invalid admin list");
    }

    return data.admin_ids;
}
