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

export async function closeTrustCircle(req, res, next) {
    try {
        const result = await trustCircleService.closeTrustCircle(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}