import express from "express";
import { pinoHttp } from "pino-http";
import { loansRouter } from "./routes/loans.routes.js";

import { logger } from "./lib/logger.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { healthRouter } from "./routes/health.routes.js";

import { internalRouter } from "./routes/internal.routes.js";

export function createApp() {
    const app = express();
    app.disable("x-powered-by");
    app.set("query parser", "simple");

    app.use(
    pinoHttp({
        logger,
        autoLogging: { ignore: (req) => req.url?.startsWith("/health") ?? false },
        customLogLevel: (_req, res, err) =>
        err || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
    }),
    );
    app.use(express.json({ limit: "16kb" }));

    app.use("/health", healthRouter);
    app.use("/api/v1/loans", loansRouter);
    app.use("/internal/v1", internalRouter);
    app.use(notFound);
    app.use(errorHandler);
    return app;
}