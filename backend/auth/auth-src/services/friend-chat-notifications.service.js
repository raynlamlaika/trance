import { prisma } from '../lib/prisma.js';
import { notifyUser } from './notification.service.js';

const POLL_INTERVAL_MS = 15_000;
const RETRY_DELAY_MS = 60_000;
const BATCH_SIZE = 20;

async function deliverNotification({ id, senderId, clientMessageId, friendship }) {
    const now = new Date();
    const retryAt = new Date(now.getTime() + RETRY_DELAY_MS);
    // Claim the row in a single statement, releasing its lock before the HTTP request.
    const claim = await prisma.friend_messages.updateMany({
        where: { id, notificationNextAttemptAt: { lte: now } },
        data: { notificationNextAttemptAt: retryAt },
    });
    if (!claim.count) return;

    if (friendship.status === 'ACCEPTED'
        && friendship.requester.status === 'active'
        && friendship.addressee.status === 'active') {
        const recipientId = senderId === friendship.requester_id
            ? friendship.addressee_id
            : friendship.requester_id;
        await notifyUser(recipientId, {
            type: 'FRIEND_MESSAGE',
            senderId,
            title: 'New message',
            body: 'A friend sent you a private message.',
            link: `/social/chat?friendId=${senderId}`,
            eventKey: `friend-message:${id}:${clientMessageId}`,
        });
    }

    await prisma.friend_messages.updateMany({
        where: { id, notificationNextAttemptAt: retryAt },
        data: { notificationNextAttemptAt: null },
    });
}

async function flushNotifications(messageId) {
    const dueMessages = await prisma.friend_messages.findMany({
        where: { id: messageId, notificationNextAttemptAt: { lte: new Date() } },
        select: {
            id: true,
            senderId: true,
            clientMessageId: true,
            friendship: {
                select: {
                    requester_id: true,
                    addressee_id: true,
                    status: true,
                    requester: { select: { status: true } },
                    addressee: { select: { status: true } },
                },
            },
        },
        orderBy: [{ notificationNextAttemptAt: 'asc' }, { id: 'asc' }],
        take: BATCH_SIZE,
    });

    const attempts = await Promise.allSettled(dueMessages.map(deliverNotification));
    const failures = attempts.filter(({ status }) => status === 'rejected').length;
    if (failures) console.warn('Friend message notifications pending retry', { count: failures });
}

export function queueFriendMessageNotificationDelivery(messageId) {
    void flushNotifications(messageId).catch((error) => {
        console.warn('Could not process friend message notifications', { name: error.name, code: error.code });
    });
}

export function startFriendMessageNotifications() {
    queueFriendMessageNotificationDelivery();
    setInterval(queueFriendMessageNotificationDelivery, POLL_INTERVAL_MS).unref();
}
