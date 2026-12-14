import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { requireInternalToken } from '../middleware/internalAuth.js';
import { PRODCAST_SERVICES, prodcast } from '../services/prodcast.service.js';
import { prisma } from '../lib/prisma.js';

import { getActiveAdminIds } from "../services/auth.service.public.js";

const internalRoutes = Router();

internalRoutes.post('/services/up', requireInternalToken, async (req, res) => {
    const service = req.body?.service;

    if (!PRODCAST_SERVICES.includes(service)) {
        return res.status(400).json({ message: 'Unknown service' });
    }

    try {
        const result = await prodcast({ service });
        return res.status(200).json({ service, ...result });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

internalRoutes.get("/admins/ids", async (_req, res) => {
  try {
    const adminIds = await getActiveAdminIds();
    return res.json({ admin_ids: adminIds });
  } catch {
    return res.status(500).json({ message: "Could not load active admins" });
  }
});

function extractAccessToken(req) {
  const header = req.get('authorization') || '';
  if (header.startsWith('Bearer ')) {
    const bearer = header.slice(7).trim();
    if (bearer) return bearer;
  }
  return req.cookies?.accessToken || null;
}

// Used by nginx auth_request before forwarding to downstream services.
internalRoutes.get('/verify-user', async (req, res) => {
  const token = extractAccessToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Missing access token' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
  if (payload.tokenType !== 'access') {
    return res.status(401).json({ message: 'Invalid token type' });
  }

  const userId = Number(payload.id);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return res.status(401).json({ message: 'Invalid token payload' });
  }

  try {
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { id: true, role: true, status: true },
    });

    // if (!user || user.status === 'deleted') {
    //   return res.status(403).json({ message: 'User is not active' });
    // }
    if (!user || user.status !== 'active') {
      return res.status(403).json({ message: 'User is not active' });
    }

    res.set('X-User-Id', String(user.id));
    res.set('X-User-Role', user.role);
    return res.status(200).json({ id: user.id, role: user.role });
  } catch {
    return res.status(503).json({ message: 'User verification unavailable' });
  }
});

export default internalRoutes;
