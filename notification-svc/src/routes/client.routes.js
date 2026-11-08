import jwt from 'jsonwebtoken';
import prisma from '../db/client.js';

export default async function clientRoutes(fastify, options) {
    //Middleware: it verify the token for all react reqs
    fastify.addHook('onRequest', async (request, reply) => {
        try {
            const authHeader = request.headers.authorization;
            if (!authHeader || !authHeader.startWith('Bearer ')) {
                return reply.status(401).send({ error: 'Missing Authorization header' });
            }

            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            request.user = { id: String(decoded.id || decoded.username) };
        } catch (error) {
            return reply.status(401).send({ error: 'Unauthorized' });
        }
    });
    // GET /api/notification -> Fetch offline history
    fastify.get('/', async (request, reply) => {
        const notification = await prisma.notification.findMany({
            where: { userId: request.user.id },
            orderBy: { createdAt: 'desc' },
            take: 50
        });
        return reply.status(200).send(notification);

    });
    fastify.get('/:id/read', async (request, reply) => {
        const id = parseInt(request.params.id);
        await prisma.notification.updateMany({
            where: {
                id: id,
                userId: request.user.id
            },
            data: { readAt: new Date() }
        });
        return reply.status(200).send({ sucess: true });
    });

    fastify.patch('/read-all', async (request, reply) => {
        await prisma.notification.updateMany({
            where: {
                userId: request.user.id,
                readAt: null
            },
            data: {readAt: new Date() }
        });
        return reply.status(200).send({ success: true });
    })
}
