import trustCircleService from '../services/trustcircle.services.js';
export async function createTrustCircle(req, res, next) {
    try
    {
        const result = await trustCircleService.createTrustCircle(req.user, req.body);
        console.log("Circle created:", result);
        res.status(201).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function joinTrustCircle(req, res, next) {
    try {
        const result = await trustCircleService.joinTrustCircle(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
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

export async function inviteToTrustCircle(req, res, next) {
    try {
        const result = await trustCircleService.inviteToTrustCircle(req.user, req.params.id, req.body);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function getTrustCircleMembers(req, res, next) {
    try {
        const result = await trustCircleService.getTrustCircleMembers(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function getTrustCircleMemberDetails(req, res, next) {
    try {
        const result = await trustCircleService.getTrustCircleMemberDetails(req.user, req.params.id, req.params.memberId);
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
    console.log('Requestǘ  thi si th frst middelle ewareeee we are in the conteooleeer'  );

        const result = await trustCircleService.startTrustCircle(req.user, req.params.id,req.body);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}
export async function getTrustCircle(req, res, next) {
    try {
        const result = await trustCircleService.getTrustCircle(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function updateTrustCircle(req, res, next) {
    try {
        const result = await trustCircleService.updateTrustCircle(req.user, req.params.id, req.body);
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

export async function getCurrentCycle(req, res, next) {
    try {
        const result = await trustCircleService.getCurrentCycle(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function createContribution(req, res, next) {
    try {
        const result = await trustCircleService.createContribution(req.user, req.params.id, req.body);
        res.status(201).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function listContributions(req, res, next) {
    try {
        const result = await trustCircleService.listContributions(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}


export async function rejectRequest(req, res, next) {
    try {
        console.log('RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRejecting request with ID:', req.body.requestId, 'for trust circle with ID:', req.params.trustcircleId, 'by user:', req.user);
        const result = await trustCircleService.rejectRequest(req.user, req.params.trustcircleId, req.body);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function acceptRequest(req, res, next) {
    try {
        console.log('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAccepting request with ID:', req.body.requestId, 'for trust circle with ID:', req.params.trustcircleId, 'by user:', req.user);
        const result = await trustCircleService.acceptRequest(req.user, req.params.trustcircleId, req.body);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }   
}

export async function joinRequest(req, res, next) {
    try {
        console.log("joinRequest called with user:", req.user, "and body:", req.body);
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
