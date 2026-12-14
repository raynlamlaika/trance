import { prisma } from '../lib/prisma.js';

export const PRODCAST_SERVICES = [
    'pool',
    'loan',
    'tc_scheduler',
    'notif',
    'trustcircle',
];

const REQUEST_TIMEOUT_MS = 5000;

const inflight = new Map();

function serviceUrl(service, userId) {
    switch (service) {
        case 'pool':
            return `${process.env.POOL_SVC_URL}/internal/v1/users/${userId}/delete`;
        case 'loan':
            return `${process.env.LOAN_SVC_URL}/internal/v1/users/${userId}/delete`;
        case 'tc_scheduler':
            return `${process.env.TC_SCHEDULER_URL}/internal/v1/users/${userId}/delete`;
        case 'notif':
            return `${process.env.NOTIFY_BASE_URL || 'http://notif-svc:3001'}/api/internal/users/${userId}/delete`;
        case 'trustcircle':
            return `${process.env.TRUSTCIRCLE_URL || 'http://trustcircle-svc:8080'}/internal/v1/users/${userId}/delete`;
        default:
            throw new Error(`Unknown Prodcast service: ${service}`);
    }
}

async function callServiceDelete(service, userId) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(serviceUrl(service, userId), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            signal: controller.signal,
        });

        return {
            ok: response.ok,
            status: response.status,
        };
    } catch (error) {
        return {
            ok: false,
            status: 0,
            error: error.message,
        };
    } finally {
        clearTimeout(timeout);
    }
}

async function runProdcast({ userId = null, service = null } = {}) {
    const services = service
        ? PRODCAST_SERVICES.filter((name) => name === service)
        : PRODCAST_SERVICES;

    const rows = await prisma.prodcast.findMany({
        where: userId ? { user_id: userId } : {},
        orderBy: { created_at: 'asc' },
    });

    const result = {
        attempted: 0,
        succeeded: 0,
        failed: 0,
        deletedRows: 0,
    };

    for (const row of rows) {
        for (const name of services) {
            if (row[name]) {
                continue;
            }

            result.attempted += 1;

            const response = await callServiceDelete(name, row.user_id);

            if (response.ok || response.status === 404) {
                row[name] = true;
                await prisma.prodcast.update({
                    where: { user_id: row.user_id },
                    data: { [name]: true },
                });
                result.succeeded += 1;
            } else {
                result.failed += 1;
            }
        }

        const allDone = PRODCAST_SERVICES.every((name) => row[name]);

        if (allDone) {
            await prisma.prodcast.delete({
                where: { user_id: row.user_id },
            });
            result.deletedRows += 1;
        }
    }

    return result;
}

export async function add_and_prodcast(userId) {

    await prisma.prodcast.upsert({
        where: { user_id: userId },
        create: { user_id: userId },
        update: {},
    });
    const service = process.env.PRODCAST_SERVICE || null;

    return prodcast({ userId, service });
}

export async function prodcast(options = {}) {
    const { userId = null, service = null } = options;

    if (service && !PRODCAST_SERVICES.includes(service)) {
        throw new Error(`Unknown Prodcast service: ${service}`);
    }

    if (!userId) {
        return runProdcast({ service });
    }

    if (inflight.has(userId)) {
        return inflight.get(userId);
    }

    const promise = runProdcast({ userId, service })
        .finally(() => inflight.delete(userId));

    inflight.set(userId, promise);
    return promise;
}
