import { createApp } from "./app.js";
import { config } from "./config.js";
import { logger } from "./lib/logger.js";
import { prisma } from "./lib/prisma.js";
import { runLoanChecks } from "./services/loan-checks.service.js"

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

const CHECK_INTERVAL_MS = 60 * 60 * 1000;

async function runScheduledChecks() {
    try {
        const result = await runLoanChecks();
        logger.info({ result }, "scheduled loan checks complete");
    } catch (error) {
        logger.error({ err: error }, "scheduled loan checks failed");
    }
}

runScheduledChecks();

const checksTimer = setInterval(runScheduledChecks, CHECK_INTERVAL_MS);
checksTimer.unref();

let stopping = false;
function shutdown(signal) {
    if (stopping) return;
    stopping = true;
    logger.info({ signal }, "shutting down");
    clearInterval(checksTimer);
    
    server.close(() => {
        prisma.$disconnect().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));