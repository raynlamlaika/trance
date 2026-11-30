import { config } from "../config.js";
import { logger } from "../lib/logger.js";

const ENDPOINT = "/api/internal/notify";
const TIMEOUT_MS = 5_000;

export async function notify(userId, type, title, body, link) {
    try {
        const response = await fetch(
            `${config.NOTIFY_BASE_URL.replace(/\/+$/, "")}${ENDPOINT}`,
            {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    targetedUserId: String(userId),
                    type,
                    title,
                    body,
                    link,
                }),
                signal: AbortSignal.timeout(TIMEOUT_MS),
            },
        );

        if (!response.ok) {
            logger.warn(
                { userId, type, status: response.status },
                "notification rejected",
            );
        }
    } catch (error) {
        logger.warn(
            { userId, type, error: error.message },
            "notification failed",
        );
    }
}
