import { httpError } from '../lib/httpError.js';

export async function lockConversation(tx, userId, friendId) {
    // Match account deletion's friendship-before-user lock order. The
    // friendship lock also orders concurrent sends for ID-based polling.
    const [friendship] = await tx.$queryRaw`
        SELECT id
        FROM friendships
        WHERE status = 'ACCEPTED'
          AND ((requester_id = ${userId} AND addressee_id = ${friendId})
            OR (requester_id = ${friendId} AND addressee_id = ${userId}))
        ORDER BY id
        LIMIT 1
        FOR UPDATE
    `;
    if (!friendship) {
        throw httpError(404, 'Friend conversation unavailable');
    }

    const activeUsers = await tx.$queryRaw`
        SELECT id
        FROM users
        WHERE id IN (${userId}, ${friendId}) AND status = 'active'
        ORDER BY id
        FOR SHARE
    `;
    if (activeUsers.length !== 2) {
        throw httpError(404, 'Friend conversation unavailable');
    }

    return friendship.id;
}
