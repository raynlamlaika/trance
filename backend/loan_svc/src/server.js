import { createApp } from "./app.js";
import { config } from "./config.js";
import { logger } from "./lib/logger.js";
import { prisma } from "./lib/prisma.js";

if (config.JWT_SECRET.length < 32) {
    logger.warn(
        "JWT_SECRET is shorter than 32 characters; use a long random secret (shared with auth)",
    );
}

process.on("unhandledRejection", (reason) => {
    logger.fatal({ err: reason }, "unhandled promise rejection");
    process.exit(1);
});

process.on("uncaughtException", (err) => {
    logger.fatal({ err }, "uncaught exception");
    process.exit(1);
});

const server = createApp().listen(config.PORT, "0.0.0.0", () => {
    logger.info({ port: config.PORT }, "loan-svc listening");
});

let stopping = false;
function shutdown(signal) {
    if (stopping) return;
    stopping = true;
    logger.info({ signal }, "shutting down");

    server.close(() => {
        prisma.$disconnect().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));