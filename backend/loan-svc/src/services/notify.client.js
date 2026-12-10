import { config } from "../config.js";
import { logger } from "../lib/logger.js";
import { prisma } from "../lib/prisma.js";

const ENDPOINT = "/api/internal/notify";
const TIMEOUT_MS = 5_000;

async function persistNotification(userId, type, title, body, link) {
    await prisma.notificationOutbox.create({
        data: {
            targetedUserId: String(userId),
            type,
            title,
            body,
            link,
        },
    });
}

async function sendPendingNotifications() {
    while (true) {
        try {
            const sent = await prisma.$transaction(
                async (tx) => {
                    const [message] = await tx.$queryRaw`
                        SELECT
                            id,
                            targeted_user_id AS "targetedUserId",
                            type,
                            title,
                            body,
                            link
                        FROM "notification_outbox"
                        ORDER BY created_at ASC
                        LIMIT 1
                        FOR UPDATE SKIP LOCKED
                    `;

                    if (!message) return false;

                    const response = await fetch(
                        `${config.NOTIFY_BASE_URL.replace(/\/+$/, "")}${ENDPOINT}`,
                        {
                            method: "POST",
                            headers: { "content-type": "application/json" },
                            body: JSON.stringify({
                                targetedUserId: message.targetedUserId,
                                type: message.type,
                                title: message.title,
                                body: message.body,
                                link: message.link,
                            }),
                            signal: AbortSignal.timeout(TIMEOUT_MS),
                        },
                    );

                    if (!response.ok) {
                        logger.warn(
                            { status: response.status },
                            "notification not sent; keeping it queued",
                        );
                        return false;
                    }

                    await tx.notificationOutbox.delete({
                        where: { id: message.id },
                    });

                    return true;
                },
                { timeout: 10_000 },
            );

            if (!sent) break;
        } catch (error) {
            logger.warn(
                { err: error },
                "notification send failed; keeping it queued",
            );
            break;
        }
    }
}

export async function notify(userId, type, title, body, link) {
    try {
        await persistNotification(userId, type, title, body, link);
        await sendPendingNotifications();
    } catch (error) {
        logger.warn({ userId, type, err: error }, "notification queue failed");
    }
}
