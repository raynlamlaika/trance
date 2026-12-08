import { Router } from 'express';
import { requireInternalToken } from '../middleware/internalAuth.js';
import { PRODCAST_SERVICES, prodcast } from '../services/prodcast.service.js';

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

export default internalRoutes;