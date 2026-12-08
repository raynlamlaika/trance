import { config } from "../config.js";

export function requireInternalToken(req, res, next) {
    const received = req.get("x-internal-token") || "";

    if (!received || received !== config.INTERNAL_SERVICE_TOKEN) {
        return res.status(401).json({ error: "Invalid internal token" });
    }

    return next();
}