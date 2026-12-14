import { httpError } from '../lib/httpError.js';
import { isPoolContributor } from './pool.client.js';

async function updateRoleToContributor(userId) {
    const { prisma } = await import('../lib/prisma.js');
    return prisma.users.update({
        where: { id: userId },
        data: { role: 'contributor' },
        select: {
            id: true,
            email: true,
            username: true,
            role: true,
        },
    });
}

export async function requestContributorRole(user, deps = {}) {
    if (!user) {
        throw httpError(401, 'Authentication required');
    }

    if (user.role === 'contributor') {
        return { user, alreadyContributor: true };
    }

    if (user.role !== 'user') {
        throw httpError(403, 'Only standard users can request contributor access');
    }

    const checkPool = deps.isPoolContributor ?? isPoolContributor;
    const updateRole = deps.updateRole ?? updateRoleToContributor;

    let eligible;
    try {
        eligible = await checkPool(user.id);
    } catch (error) {
        if (error?.status === 503 || error?.statusCode === 503) {
            throw error;
        }
        throw httpError(503, 'Contributor check unavailable');
    }

    if (!eligible) {
        throw httpError(403, 'Contributor eligibility not met');
    }

    const updatedUser = await updateRole(user.id);
    return { user: updatedUser, alreadyContributor: false };
}
