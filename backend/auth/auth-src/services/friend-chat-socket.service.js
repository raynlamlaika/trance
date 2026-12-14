import jwt from 'jsonwebtoken';
import { WebSocket, WebSocketServer } from 'ws';
import { prisma } from '../lib/prisma.js';
import { lockConversation } from './friend-chat-access.service.js';

const CHAT_PATH = '/auth/friends/chat/ws';
const AUTH_TIMEOUT_MS = 5000;
const HEARTBEAT_INTERVAL_MS = 25_000;
const MAX_ID = 2147483647;
const subscriptions = new Set();

function validId(id) {
    return Number.isInteger(id) && id > 0 && id <= MAX_ID;
}

export function closeFriendConversation(friendshipId) {
    for (const { socket, conversationId } of subscriptions) {
        if (conversationId === friendshipId) socket.close(1008, 'Conversation unavailable');
    }
}

export function closeUserFriendChats(userId) {
    for (const { socket, participantId, friendId } of subscriptions) {
        if (participantId === userId || friendId === userId) socket.close(1008, 'Conversation unavailable');
    }
}

export async function broadcastFriendMessage(friendshipId, senderId, friendId, message) {
    const listeners = [...subscriptions].filter(({ conversationId }) => conversationId === friendshipId);
    if (!listeners.length) return;

    try {
        await prisma.$transaction(async (tx) => {
            const currentId = await lockConversation(tx, senderId, friendId);
            if (currentId !== friendshipId) {
                closeFriendConversation(friendshipId);
                return;
            }

            const event = JSON.stringify({ type: 'message', message });
            for (const { socket, expiresAt } of listeners) {
                if (socket.readyState !== WebSocket.OPEN) continue;
                if (expiresAt <= Date.now()) socket.close(1008, 'Session expired');
                else socket.send(event);
            }
        });
    } catch (error) {
        if (error.statusCode === 404) {
            closeFriendConversation(friendshipId);
            return;
        }
        console.warn('Friend chat message broadcast failed', { name: error.name, code: error.code });
        for (const { socket } of listeners) socket.close(1011, 'Chat temporarily unavailable');
    }
}

async function closeRevokedSubscriptions() {
    const conversationIds = [...new Set([...subscriptions].map(({ conversationId }) => conversationId))];
    if (!conversationIds.length) return;

    const available = await prisma.friendships.findMany({
        where: {
            id: { in: conversationIds },
            status: 'ACCEPTED',
            requester: { status: 'active' },
            addressee: { status: 'active' },
        },
        select: { id: true },
    });
    const activeIds = new Set(available.map(({ id }) => id));
    for (const id of conversationIds) {
        if (!activeIds.has(id)) closeFriendConversation(id);
    }
}

export function attachFriendChat(server, origins) {
    const sockets = new WebSocketServer({ noServer: true, maxPayload: 8192 });
    server.on('upgrade', (request, socket, head) => {
        const origin = request.headers.origin;
        const scheme = request.headers['x-forwarded-proto'] === 'https' || request.socket.encrypted ? 'https' : 'http';
        if (request.url !== CHAT_PATH
            || (origin && !origins.includes(origin) && origin !== `${scheme}://${request.headers.host}`)) {
            socket.destroy();
            return;
        }
        sockets.handleUpgrade(request, socket, head, (connection) => sockets.emit('connection', connection));
    });

    const heartbeat = setInterval(() => {
        for (const socket of sockets.clients) {
            if (socket.readyState !== WebSocket.OPEN) continue;
            if (!socket.isAlive) {
                socket.terminate();
                continue;
            }
            socket.isAlive = false;
            socket.ping();
        }
        void closeRevokedSubscriptions().catch((error) => {
            console.warn('Could not check friend chat subscriptions', { name: error.name, code: error.code });
        });
    }, HEARTBEAT_INTERVAL_MS);
    heartbeat.unref();
    server.once('close', () => clearInterval(heartbeat));

    sockets.on('connection', (socket) => {
        let subscription;
        let expiryTimer;
        const authTimer = setTimeout(() => socket.close(1008, 'Subscription timed out'), AUTH_TIMEOUT_MS);
        authTimer.unref();
        socket.isAlive = true;
        socket.on('pong', () => { socket.isAlive = true; });
        socket.on('error', () => socket.terminate());
        socket.once('close', () => {
            clearTimeout(authTimer);
            clearTimeout(expiryTimer);
            subscriptions.delete(subscription);
        });

        socket.once('message', async (frame) => {
            try {
                const { token, friendId } = JSON.parse(frame.toString());
                const user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
                if (user.tokenType !== 'access' || !validId(user.id) || !validId(friendId)
                    || user.id === friendId || !Number.isSafeInteger(user.exp)) {
                    throw new Error('Invalid friend chat subscription');
                }

                const conversationId = await prisma.$transaction((tx) => lockConversation(tx, user.id, friendId));
                if (socket.readyState !== WebSocket.OPEN) return;

                const expiresAt = user.exp * 1000;
                if (expiresAt <= Date.now()) {
                    socket.close(1008, 'Session expired');
                    return;
                }
                clearTimeout(authTimer);
                expiryTimer = setTimeout(() => socket.close(1008, 'Session expired'), expiresAt - Date.now());
                expiryTimer.unref();
                subscription = { socket, conversationId, participantId: user.id, friendId, expiresAt };
                subscriptions.add(subscription);
                socket.send(JSON.stringify({ type: 'ready' }));
            } catch {
                socket.close(1008, 'Subscription denied');
            }
        });
    });
}
