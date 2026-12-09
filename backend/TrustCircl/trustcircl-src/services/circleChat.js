import jwt from 'jsonwebtoken';
import { WebSocket, WebSocketServer } from 'ws';
import prisma from '../lib/prisma.js';
import { circleRow, lockCircle } from '../lib/lockCircle.js';
import { notifyUser } from './notifications.js';

const subscriptions = new Set();

export function broadcastCircleChange(circleId, formerMemberId) {
  const event = JSON.stringify({ type: 'circle-changed' });
  for (const { socket, user, circleId: subscribedId } of subscriptions) {
    if (subscribedId !== circleId || socket.readyState !== WebSocket.OPEN) continue;
    if (!user.exp || Date.now() < user.exp * 1000) socket.send(event);
    if (user.id === formerMemberId) socket.close(1008, 'Circle membership ended');
  }
}

function verifyUser(token) {
  const user = jwt.verify(token, process.env.JWT_SECRET);
  if (user.tokenType !== 'access' || !Number.isInteger(user.id) || typeof user.username !== 'string') {
    throw new Error('Invalid user');
  }
  return user;
}

export function authenticateChat(req, res, next) {
  try {
    const authorization = req.get('Authorization');
    req.user = verifyUser(authorization?.startsWith('Bearer ') ? authorization.slice(7) : null);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired access token' });
  }
  next();
}

export async function listMessages(req, res) {
  const limit = Number(req.query.limit ?? 20);
  const before = req.query.before === undefined ? undefined : Number(req.query.before);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100 ||
      (before !== undefined && (!Number.isInteger(before) || before < 1 || before > 2147483647))) {
    return res.status(400).json({ error: 'Invalid message pagination' });
  }

  const rows = await prisma.circleMessage.findMany({
    where: { circleId: Number(req.params.id), id: before === undefined ? undefined : { lt: before } },
    orderBy: { id: 'desc' },
    take: limit + 1,
  });
  const messages = rows.slice(0, limit);
  res.json({ messages, nextCursor: rows.length > limit ? messages.at(-1).id : null });
}

async function notifyCircleMembers({ circleId, senderId, senderName }, circleName) {
  const recipients = await prisma.circleMember.findMany({
    where: { circleId, userId: { not: senderId } },
    select: { userId: true },
  });
  await Promise.all(recipients.map(async ({ userId }) => {
    try {
      await notifyUser(userId, {
        type: 'CIRCLE_MESSAGE',
        senderId,
        title: `Message from "${senderName}" in "${circleName}"`,
        body: 'Open the circle chat to read it.',
        link: `/circles/chats?circleId=${circleId}`,
      });
    } catch (error) {
      console.error('Circle message notification failed for user', userId, error);
    }
  }));
}

export async function createMessage(req, res) {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text || text.length > 2000) {
    return res.status(400).json({ error: 'Enter a message of 1–2000 characters' });
  }

  const circleId = Number(req.params.id);
  const message = await prisma.$transaction(async (tx) => {
    const circle = await circleRow(tx, circleId).forUpdate();
    if (!circle) return null;

    const member = await tx.circleMember.findUnique({
      where: { circleId_userId: { circleId, userId: req.user.id } },
      select: { circle: { select: { deletedAt: true } } },
    });
    if (!member || member.circle.deletedAt) return null;
    return tx.circleMessage.create({
      data: { circleId, senderId: req.user.id, senderName: req.user.username, text },
    });
  });
  if (!message) return res.status(403).json({ error: 'This chat is read-only or no longer available' });
  res.status(201).json({ message });

  void notifyCircleMembers(message, req.circle.name).catch((error) => {
    console.error('Circle message notifications failed', error);
  });

  try {
    const listeners = [...subscriptions].filter((entry) => entry.circleId === circleId);
    if (!listeners.length) return;
    const members = await prisma.circleMember.findMany({
      where: { circleId, userId: { in: listeners.map(({ user }) => user.id) } },
      select: { userId: true },
    });
    const memberIds = new Set(members.map(({ userId }) => userId));
    const event = JSON.stringify({ type: 'message', message });
    for (const { socket, user } of listeners) {
      if (socket.readyState !== WebSocket.OPEN) continue;
      if (!memberIds.has(user.id) || (user.exp && Date.now() >= user.exp * 1000)) {
        socket.close(1008, 'Subscription expired');
        continue;
      }
      socket.send(event);
    }
  } catch (error) {
    console.error('Circle message delivery failed', error);
  }
}

export function attachCircleChat(server, origins) {
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 8192 });

  server.on('upgrade', (request, socket, head) => {
    if (request.url !== '/trustcircle/chat/ws') return socket.destroy();
    const origin = request.headers.origin;
    if (origin && !origins.includes(origin) && !['http://', 'https://'].some((scheme) => origin === scheme + request.headers.host)) {
      return socket.destroy();
    }
    sockets.handleUpgrade(request, socket, head, (connection) => sockets.emit('connection', connection));
  });

  const heartbeat = setInterval(() => {
    for (const socket of sockets.clients) {
      if (!socket.alive) {
        socket.terminate();
        continue;
      }
      socket.alive = false;
      if (socket.readyState === WebSocket.OPEN) socket.ping();
    }
  }, 25000);
  heartbeat.unref();
  server.on('close', () => clearInterval(heartbeat));

  sockets.on('connection', (socket) => {
    let subscription;
    const timeout = setTimeout(() => socket.terminate(), 5000);
    socket.alive = true;
    socket.on('pong', () => { socket.alive = true; });
    socket.on('error', () => socket.terminate());
    socket.on('close', () => {
      clearTimeout(timeout);
      subscriptions.delete(subscription);
    });

    socket.once('message', async (frame) => {
      try {
        const { token, circleId } = JSON.parse(frame.toString());
        const user = verifyUser(token);
        if (!Number.isInteger(circleId) || circleId < 1 || circleId > 2147483647) {
          throw new Error('Invalid circle');
        }
        await prisma.$transaction(async (tx) => {
          await lockCircle(tx, circleId);
          const member = await tx.circleMember.findUnique({
            where: { circleId_userId: { circleId, userId: user.id } },
            select: { id: true },
          });
          if (!member) throw new Error('Membership required');
          if (socket.readyState !== WebSocket.OPEN) return;
          subscription = { socket, user, circleId };
          subscriptions.add(subscription);
        });
        if (!subscription || socket.readyState !== WebSocket.OPEN) return;
        clearTimeout(timeout);
        socket.send(JSON.stringify({ type: 'ready' }));
      } catch {
        socket.close(1008, 'Subscription denied');
      }
    });
  });
}
