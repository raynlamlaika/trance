import trustCircleService from '../services/trustcircle.services.js';
export async function createTrustCircle(req, res, next) {
    try
    {
        const result = await trustCircleService.createTrustCircle(req.user, req.body);
        res.status(201).json(result);
    } catch (err) {
        res.status(err.status || 400).json({ message: err.message });
    }
}

export async function updateTrustCircle(req, res) {
    try {
        const data = await trustCircleService.updateTrustCircle(req.user, Number(req.params.id), req.body.name);
        return res.json({ data });
    } catch (error) {
        if (error.status) return res.status(error.status).json({ message: error.message });
        throw error;
    }
}

export async function updateMemberNote(req, res) {
    const text = req.body?.note;
    const note = typeof text === 'string' ? text.trim() : null;
    if (note === null || note.length > 280 || note.includes(String.fromCharCode(0))) {
        return res.status(400).json({ message: 'Enter a note of at most 280 characters' });
    }
    try {
        const data = await trustCircleService.updateMemberNote(req.user, Number(req.params.id), note || null);
        return res.json({ data });
    } catch (error) {
        if (error.status) return res.status(error.status).json({ message: error.message });
        throw error;
    }
}

export async function leaveTrustCircle(req, res, next) {
    try {
        const result = await trustCircleService.leaveTrustCircle(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function removeTrustCircleMember(req, res, next) {
    try {
        const result = await trustCircleService.removeTrustCircleMember(req.user, req.params.id, req.params.userId);
        res.status(200).json(result);
    } catch (err) {
        if (!err.status) return next(err);
        res.status(err.status).json({ message: err.message });
    }
}

export async function closeTrustCircle(req, res, next) {
    try {
        const result = await trustCircleService.closeTrustCircle(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function startTrustCircle(req, res, next) {
    try {
        const result = await trustCircleService.startTrustCircle(req.user, req.params.id,req.body);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}
export async function listMyTrustCircles(req, res, next) {
    try {
        const result = await trustCircleService.listMyTrustCircles(req.user);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function listPublicCreatedTrustCircles(req, res, next) {
    const userId = Number(req.params.userId);
    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(400).json({ message: 'Invalid user id' });
    }

    try {
        const result = await trustCircleService.listPublicCreatedTrustCircles(userId);
        return res.status(200).json(result);
    } catch (err) {
        return next(err);
    }
}

export async function rejectRequest(req, res, next) {
    try {
        const result = await trustCircleService.rejectRequest(req.user, req.params.trustcircleId, req.body);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function acceptRequest(req, res, next) {
    try {
        const result = await trustCircleService.acceptRequest(req.user, req.params.trustcircleId, req.body);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }   
}

export async function joinRequest(req, res, next) {
    try {
        const result = await trustCircleService.joinRequest(req.user, req.body);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function listRequests(req, res, next) {
    try {
        const result = await trustCircleService.listRequests(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}
