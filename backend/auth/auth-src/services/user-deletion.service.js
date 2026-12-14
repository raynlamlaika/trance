import { prisma } from '../lib/prisma.js';
import { httpError } from '../lib/httpError.js';
import { add_and_prodcast } from './prodcast.service.js';
import { closeUserFriendChats } from './friend-chat-socket.service.js';

const DELETED_USERNAME_PREFIX = 'MicroLendUser_';

export function deletedUsername(userId) {
    return `${DELETED_USERNAME_PREFIX}${userId}`;
}

export async function deleteUserById(targetUserId, {
    actorId = null,
    selfDelete = false,
} = {}) {
    const target = await prisma.users.findUnique({
        where: { id: targetUserId },
    });

    if (!target) {
        throw httpError(404, 'User not found');
    }

    if (target.status === 'deleted') {
        const propagation = await add_and_prodcast(targetUserId);
        return { user: target, alreadyDeleted: true, propagation };
    }

    if (actorId !== null && actorId === targetUserId && !selfDelete) {
        throw httpError(409, 'Admins cannot delete their own account from the admin panel');
    }

    if (actorId !== null && target.role === 'admin' && !selfDelete) {
        throw httpError(409, 'Admins cannot delete another admin account');
    }

    const user = await prisma.$transaction(async (tx) => {
        if (target.role === 'admin') {
            const activeAdmins = await tx.users.count({
                where: { role: 'admin', status: 'active' },
            });

            if (activeAdmins <= 1) {
                throw httpError(409, 'Cannot delete the last active admin');
            }
        }

        await tx.friendships.deleteMany({
            where: {
                OR: [
                    { requester_id: targetUserId },
                    { addressee_id: targetUserId },
                ],
            },
        });

        await tx.user_sessions.deleteMany({
            where: { user_id: targetUserId },
        });

        await tx.email_verification_codes.deleteMany({
            where: { user_id: targetUserId },
        });

        return tx.users.update({
            where: { id: targetUserId },
            data: {
                username: deletedUsername(targetUserId),
                email: null,
                password_hash: null,
                phone: null,
                bio: null,
                next_surf: null,
                email_verified: false,
                role: 'user',
                status: 'deleted',
                deleted_at: new Date(),
            },
        });
    });

    closeUserFriendChats(targetUserId);
    const propagation = await add_and_prodcast(targetUserId);

    return {
        user,
        alreadyDeleted: false,
        propagation,
    };
}
