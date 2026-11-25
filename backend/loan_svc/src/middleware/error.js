import { HttpError } from "../lib/errors.js";
import { logger } from "../lib/logger.js";

export function notFound(_req, _res, next) {
    next(new HttpError(404, "Not Found"));
}

export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        next(err);
        return;
    }
    if (err instanceof HttpError) {
        res.status(err.status).json({ detail: err.detail });
        return;
    }

    if (err instanceof SyntaxError && "body" in err) {
        res.status(422).json({
          detail: [{ loc: ["body"], msg: "Invalid JSON body", type: "json_invalid" }],
        });
        return;
    }
    if (typeof err === "object" && err !== null && err.type === "entity.too.large") {
        res.status(413).json({ detail: "Request body too large" });
        return;
    }

    logger.error({ err, path: req.path }, "unhandled error");
    res.status(500).json({ detail: "Internal server error." });
}
