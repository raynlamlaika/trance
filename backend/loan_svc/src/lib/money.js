import { HttpError } from "./errors.js";

export const MINOR_PER_MAJOR = 100;
export const MAX_AMOUNT_MINOR = 1_000_000_000

const AMOUNT_RE = /^(\d{1,13})(?:\.(\d{1,2}))?$/;

export function toMinor(value) {
    let text;
    
    if (typeof value === "number" && Number.isFinite(value)) {
        text = String(value);
    }
    else if (typeof value === "string") {
        text = value.trim();
    }
    else {
        throw new HttpError(422, "Invalid amount");
    }

    const match = AMOUNT_RE.exec(text);
    if (!match)
        throw new HttpError(422, "Invalid amount");

    const whole = Number(match[1]);
    const fraction = Number((match[2] ?? "").padEnd(2, "0"));
    const minor = whole * MINOR_PER_MAJOR + fraction;

    if (!Number.isSafeInteger(minor) || minor <= 0 || minor > MAX_AMOUNT_MINOR)
    {
         throw new HttpError(422, "Invalid amount");
    }

    return minor;
}

export function toMajor(minor) {
    if (minor === null || minor === undefined) return null;
    return Number(minor) / MINOR_PER_MAJOR;
}

export function majorToMinor(value) {
    const amount = typeof value === "string" && value.trim() !== "" ? Number(value)
    : value;

    if (typeof amount !== "number" || !Number.isFinite(amount))
        throw new Error(`Invalid money amount: ${String(value)}`);

    return Math.round(amount * MINOR_PER_MAJOR);
}

export function fmt(minor) {
    return `${(minor / MINOR_PER_MAJOR).toFixed(2)} MLC`;
}

export function majorString(minor) {
    if (!Number.isSafeInteger(minor) || minor < 0) {
        throw new Error(`Invalid minor amount: ${minor}`);
    }

    const whole = Math.floor(minor / MINOR_PER_MAJOR);
    const fraction = String(minor % MINOR_PER_MAJOR).padStart(2, "0");

    return `${whole}.${fraction}`;
}

