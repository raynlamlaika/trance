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

async function announceToAuth() {
    for (let attempt = 0; attempt < 10; attempt += 1) {
        try {
            const response = await fetch(
                `${config.AUTH_BASE_URL.replace(/\/+$/, "")}/auth/internal/services/up`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-Internal-Token": config.INTERNAL_SERVICE_TOKEN,
                    },
                    body: JSON.stringify({ service: "loan" }),
                    signal: AbortSignal.timeout(5_000),
                },
            );

            if (response.ok) {
                logger.info("Announced loan service to auth");
                return;
            }

            logger.warn(
                { status: response.status },
                "Auth did not accept loan service announcement",
            );
        } catch (error) {
            logger.warn(
                { err: error },
                "Could not announce loan service to auth",
            );
        }

        if (attempt < 9) {
            await new Promise((resolve) => {
                setTimeout(resolve, Math.min(30_000, 2 ** attempt * 1000));
            });
        }
    }
}

const server = createApp().listen(config.PORT, "0.0.0.0", () => {
    logger.info({ port: config.PORT }, "loan-svc listening");
    void announceToAuth();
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