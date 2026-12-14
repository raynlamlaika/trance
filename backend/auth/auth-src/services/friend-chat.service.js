import { httpError } from '../lib/httpError.js';
import { prisma } from '../lib/prisma.js';
import { lockConversation } from './friend-chat-access.service.js';
import { queueFriendMessageNotificationDelivery } from './friend-chat-notifications.service.js';
import { broadcastFriendMessage } from './friend-chat-socket.service.js';

const PAGE_SIZE = 50;
const publicMessageFields = { id: true, senderId: true, text: true, createdAt: true };

export function listFriendMessages(userId, friendId, { before, after }) {
    const forwards = after !== undefined;
    const id = forwards ? { gt: after } : before === undefined ? undefined : { lt: before };

    return prisma.$transaction(async (tx) => {
        const friendshipId = await lockConversation(tx, userId, friendId);
        const rows = await tx.friend_messages.findMany({
            where: { friendshipId, id },
            orderBy: { id: forwards ? 'asc' : 'desc' },
            take: PAGE_SIZE + 1,
            select: publicMessageFields,
        });
        const messages = rows.slice(0, PAGE_SIZE);
        const nextCursor = rows.length > PAGE_SIZE ? messages.at(-1).id : null;
        if (!forwards) messages.reverse();
        return { messages, nextCursor };
    });
}

export async function saveFriendMessage(userId, friendId, text, clientMessageId) {
    const { message, friendshipId } = await prisma.$transaction(async (tx) => {
        const friendshipId = await lockConversation(tx, userId, friendId);
        const identity = { friendshipId, senderId: userId, clientMessageId };
        const existing = await tx.friend_messages.findUnique({
            where: { friendshipId_senderId_clientMessageId: identity },
            select: publicMessageFields,
        });
        if (existing) {
            if (existing.text !== text) {
                throw httpError(409, 'Message ID already used with different text');
            }
            return { message: existing };
        }

        const message = await tx.friend_messages.create({
            data: { ...identity, text, notificationNextAttemptAt: new Date() },
            select: publicMessageFields,
        });
        return { message, friendshipId };
    });
    if (friendshipId !== undefined) {
        queueFriendMessageNotificationDelivery(message.id);
        void broadcastFriendMessage(friendshipId, userId, friendId, message);
    }
    return message;
}
