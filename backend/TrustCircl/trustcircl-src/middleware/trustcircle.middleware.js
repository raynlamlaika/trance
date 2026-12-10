import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma.js';

const MAX_ID = 2_147_483_647;
const MAX_JOIN_ATTEMPTS = 10;
const JOIN_WINDOW_MS = 60_000;
const joinAttempts = new Map();
let lastJoinCleanup = 0;

function isPositiveId(value) {
    return Number.isSafeInteger(value) && value > 0 && value <= MAX_ID;
}

function isObjectBody(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validDateString(value) {
    return typeof value === 'string' && value.trim() !== '' &&
        Number.isFinite(Date.parse(value));
}

function validateCircleFields(body, { creating = false } = {}) {
    if (body.name !== undefined &&
        (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 100)) {
        return 'Circle name must be between 1 and 100 characters';
    }

    if (body.monthlyAmount !== undefined) {
        const amount = typeof body.monthlyAmount === 'number' || typeof body.monthlyAmount === 'string'
            ? Number(body.monthlyAmount)
            : NaN;
        if (!Number.isFinite(amount) || amount < 100 || amount > 10_000) {
            return 'Contribution amount must be between 100 and 10,000 MLC';
        }
    } else if (creating) {
        return 'Contribution amount is required';
    }

    if (body.maxMembers !== undefined &&
        (!Number.isInteger(body.maxMembers) || body.maxMembers < 2 || body.maxMembers > 20)) {
        return 'Maximum members must be an integer between 2 and 20';
    } else if (creating && body.maxMembers === undefined) {
        return 'Maximum members are required';
    }

    if (body.NumberOfRounds !== undefined &&
        (!Number.isInteger(body.NumberOfRounds) || body.NumberOfRounds < 1 || body.NumberOfRounds > 24)) {
        return 'Number of rounds must be an integer between 1 and 24';
    }

    if (body.startDate !== undefined && !validDateString(body.startDate)) {
        return 'Start date must be a valid date string';
    } else if (creating && !validDateString(body.startDate)) {
        return 'A valid start date is required';
    }

    if (body.cycleTimeDays !== undefined &&
        (!Number.isInteger(body.cycleTimeDays) || body.cycleTimeDays < 1 || body.cycleTimeDays > 365)) {
        return 'Payment period must be an integer between 1 and 365 days';
    }

    return null;
}

export function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const tokenMatch = typeof authHeader === 'string'
        ? authHeader.match(/^Bearer\s+(\S+)$/i)
        : null;

    if (!tokenMatch) {
        return res.status(401).json({ message: 'Access token required' });
    }

    try {
        const decoded = jwt.verify(tokenMatch[1], process.env.JWT_SECRET);
        if (decoded.tokenType !== 'access' ||
            !isPositiveId(decoded.id) ||
            typeof decoded.username !== 'string' ||
            typeof decoded.role !== 'string') {
            return res.status(401).json({ message: 'Invalid or expired access token' });
        }

        req.user = {
            id: decoded.id,
            username: decoded.username,
            email: decoded.email,
            role: decoded.role,
        };
        return next();
    } catch {
        return res.status(401).json({ message: 'Invalid or expired access token' });
    }
}

export function isContributor(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
    }
    if (req.user.role !== 'contributor') {
        return res.status(403).json({ message: 'Contributors only' });
    }
    return next();
}

export function validateTrustCircle(req, res, next) {
    const body = req.body;
    if (!isObjectBody(body)) {
        return res.status(400).json({ message: 'Request body must be an object' });
    }

    if (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 100 ||
        typeof body.description !== 'string' || !body.description.trim() ||
        body.description.trim().length > 2_000) {
        return res.status(400).json({
            message: 'A circle name and description are required; name must be at most 100 characters and description at most 2,000 characters',
        });
    }

    const validationError = validateCircleFields(body, { creating: true });
    if (validationError) return res.status(400).json({ message: validationError });
    return next();
}

export async function isCircleMember(req, res, next) {
    const circleId = Number(req.params.id);
    if (!isPositiveId(circleId)) {
        return res.status(400).json({ error: 'Invalid circle id' });
    }
    if (!req.user || !isPositiveId(req.user.id)) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    try {
        const member = await prisma.circleMember.findUnique({
            where: { circleId_userId: { circleId, userId: req.user.id } },
            select: { id: true, circle: { select: { creatorId: true, status: true, name: true } } },
        });

        if (!member) return res.status(404).json({ error: 'Circle not found' });
        req.member = member;
        req.circle = member.circle;
        return next();
    } catch (error) {
        return next(error);
    }
}

export async function getCircleById(req, res, next) {
    const circleId = Number(req.params.id);
    if (!isPositiveId(circleId)) {
        return res.status(400).json({ error: 'Invalid circle id' });
    }

    try {
        const circle = await prisma.trustCircle.findUnique({ where: { id: circleId } });
        if (!circle) return res.status(404).json({ error: 'Trust circle not found' });
        req.circle = circle;
        return next();
    } catch (error) {
        return next(error);
    }
}

export function isCircleCreator(req, res, next) {
    if (!req.circle) {
        return res.status(404).json({ error: 'Trust circle not found' });
    }
    if (!req.user || !isPositiveId(req.user.id)) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    if (req.circle.creatorId !== req.user.id) {
        return res.status(403).json({ error: 'Only the creator can do this' });
    }
    return next();
}

export function validateJoin(req, res, next) {
    const joinCode = req.body?.joinCode;
    if (typeof joinCode !== 'string' ||
        !/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/i.test(joinCode.trim())) {
        return res.status(400).json({ message: 'Join code must be 8 valid characters' });
    }
    req.body.joinCode = joinCode.trim().toUpperCase();
    return next();
}

export function joinLimiter(req, res, next) {
    const userId = req.user?.id;
    if (!isPositiveId(userId)) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    const now = Date.now();
    if (now - lastJoinCleanup >= JOIN_WINDOW_MS) {
        for (const [id, entry] of joinAttempts) {
            if (entry.resetAt <= now) joinAttempts.delete(id);
        }
        lastJoinCleanup = now;
    }

    let attempts = joinAttempts.get(userId);
    if (!attempts || attempts.resetAt <= now) {
        attempts = { count: 0, resetAt: now + JOIN_WINDOW_MS };
        joinAttempts.set(userId, attempts);
    }

    if (attempts.count >= MAX_JOIN_ATTEMPTS) {
        res.set('Retry-After', String(Math.ceil((attempts.resetAt - now) / 1000)));
        return res.status(429).json({ message: 'Too many join attempts. Try again shortly.' });
    }

    attempts.count += 1;
    return next();
}

export function validateStarting(req, res, next) {
    if (!isObjectBody(req.body) || !validDateString(req.body.startedAt)) {
        return res.status(400).json({ message: 'A valid startedAt timestamp is required' });
    }

    if (Math.abs(Date.now() - Date.parse(req.body.startedAt)) > 5 * 60 * 1000) {
        return res.status(400).json({
            message: 'The start time is invalid. Please confirm the start again',
        });
    }
    return next();
}

export function validateTrustCircleUpdate(req, res, next) {
    const body = req.body;
    if (!isObjectBody(body)) {
        return res.status(400).json({ message: 'Request body must be an object' });
    }

    const allowedFields = new Set(['name', 'monthlyAmount', 'maxMembers', 'NumberOfRounds', 'startDate']);
    const fields = Object.keys(body);
    if (fields.length === 0 || fields.some((field) => !allowedFields.has(field))) {
        return res.status(400).json({ message: 'Provide valid circle fields to update' });
    }

    const validationError = validateCircleFields(body);
    if (validationError) return res.status(400).json({ message: validationError });
    return next();
}
