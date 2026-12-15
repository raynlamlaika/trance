import jwt from 'jsonwebtoken';
import prisma from '../db/client.js';
import { activeSockets } from '../sockets/socket.manager.js';

const HISTORY_PAGE_SIZE = 50;
const MESSAGE_NOTIFICATION_TYPES = ['FRIEND_MESSAGE', 'CIRCLE_MESSAGE'];

function parseNotificationId(value) {
    if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
    const id = Number(value);
    return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

function sendReadStatus(request, event) {
    const payload = JSON.stringify(event);
    const logSendError = (error) => {
        if (error) request.log.warn({ err: error }, 'Could not send notification read status');
    };

    for (const connection of activeSockets.get(request.user.id) ?? []) {
        if (connection.readyState !== connection.OPEN) continue;

        try {
            connection.send(payload, logSendError);
        } catch (error) {
            logSendError(error);
        }
    }
}

async function setReadStatus(request, reply, readAt) {
    const id = parseNotificationId(request.params.id);
    if (id === null) {
        return reply.status(400).send({ error: 'Invalid notification ID' });
    }

    const updated = await prisma.notification.updateMany({
        where: { id, userId: request.user.id },
        data: { readAt }
    });
    if (updated.count === 0) {
        return reply.status(404).send({ error: 'Notification not found' });
    }

    sendReadStatus(request, { type: 'NOTIFICATION_READ_STATUS', id, readAt });
    return reply.status(200).send({ success: true, id, readAt });
}

export default async function clientRoutes(fastify, options) {
    //Middleware: it verify the token for all react reqs
    fastify.addHook('onRequest', async (request, reply) => {
        try {
            const authHeader = request.headers.authorization;
            if (!authHeader || !authHeader.startsWith('Bearer ')) {                
            return reply.status(401).send({ error: 'Missing Authorization header' });
            }

            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            request.user = { id: String(decoded.id || decoded.username) };
        } catch (error) {
            return reply.status(401).send({ error: 'Unauthorized' });
        }
    });
    fastify.get('/', async (request, reply) => {
        const { before } = request.query;
        const cursor = before === undefined ? undefined : parseNotificationId(before);
        if (cursor === null) {
            return reply.status(400).send({ error: 'Invalid notification cursor' });
        }

        const rows = await prisma.notification.findMany({
            where: {
                userId: request.user.id,
                ...(cursor === undefined ? {} : { id: { lt: cursor } })
            },
            orderBy: { id: 'desc' },
            take: HISTORY_PAGE_SIZE + 1
        });
        const notifications = rows.slice(0, HISTORY_PAGE_SIZE);
        const nextCursor = rows.length > HISTORY_PAGE_SIZE ? notifications.at(-1).id : null;
        return reply.status(200).send({ notifications, nextCursor });
    });

    fastify.get('/unread-count', async (request, reply) => {
        const [messageGroups, otherUnreadCount] = await Promise.all([
            prisma.notification.groupBy({
                by: ['type', 'link', 'senderId'],
                where: {
                    userId: request.user.id,
                    readAt: null,
                    type: { in: MESSAGE_NOTIFICATION_TYPES },
                    link: { not: null }
                }
            }),
            prisma.notification.count({
                where: {
                    userId: request.user.id,
                    readAt: null,
                    OR: [
                        { type: { notIn: MESSAGE_NOTIFICATION_TYPES } },
                        { link: null }
                    ]
                }
            })
        ]);
        const unreadCount = messageGroups.length + otherUnreadCount;
        return reply.status(200).send({ unreadCount });
    });

    fastify.patch('/:id/read', (request, reply) => setReadStatus(request, reply, new Date().toISOString()));
    fastify.patch('/:id/unread', (request, reply) => setReadStatus(request, reply, null));

    fastify.patch('/read-all', async (request, reply) => {
        try {
            const readAt = new Date().toISOString();
            const updated = await prisma.notification.updateMany({
                where: { userId: request.user.id, readAt: null, createdAt: { lte: readAt } },
                data: { readAt }
            });

            sendReadStatus(request, { type: 'MARK_ALL_READ', readAt });
            return reply.status(200).send({ success: true, count: updated.count, readAt });
        } catch (error) {
            request.log.error({ err: error }, 'Could not mark notifications as read');
            return reply.status(500).send({ error: 'Internal Server Error' });
        }
    });
}
