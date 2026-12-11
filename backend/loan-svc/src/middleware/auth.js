import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { HttpError } from "../lib/errors.js";

export function decodeUser(token) {
    let payload;
    try {
        const decoded = jwt.verify(token, config.JWT_SECRET, {
            algorithms: [config.JWT_ALGO],
        });
        if (typeof decoded === "string") return "Invalid token";
        payload = decoded;
    } catch {
        return "Invalid token";
    }
    if (typeof payload.exp !== "number") return "Invalid token";

    const userId = Number(payload.id ?? payload.sub);
    if (!Number.isSafeInteger(userId) || userId <= 0) return "Invalid token";

    const tokenType = payload.tokenType ?? payload.type ?? "access";
    if (tokenType !== "access") return "Invalid token type";

    return {
        userId,
        username: typeof payload.username === "string" ? payload.username : "",
        role: typeof payload.role === "string" ? payload.role : "",
    };
}

export function requireUser(req, res, next) {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (!token) {
        res.setHeader("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Missing token");
    }

    const user = decodeUser(token);
    if (typeof user === "string") {
        res.setHeader("WWW-Authenticate", "Bearer");
        throw new HttpError(401, user);
    }

    req.user = user;
    next();
}

export function currentUser(req) {
    if (!req.user) throw new HttpError(401, "Missing token");
    return req.user;
}

export function requireAdmin(req, res, next) {
    if (req.user?.role !== "admin") {
        throw new HttpError(403, "Admin access required");
    }

    next();
}