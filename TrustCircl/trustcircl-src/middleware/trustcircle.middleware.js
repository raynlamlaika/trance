import jwt from 'jsonwebtoken';

export function authenticateToken(req, res, next) {
    const data = req.body || {};
    console.log('Request body:', data);
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
        return res.status(401).json({
            message: 'Access token required'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
        req.user = {
            id: decoded.id,
            username: decoded.username,
            email: decoded.email,
            role: decoded.role || 'contributor'
        };
        return next();
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
}

export function isContributor(req, res, next) {
    if (!req.user) {
        return res.status(401).json({
            message: 'Unauthorized'
        });
    }

    if (req.user.role !== 'contributor') {
        return res.status(403).json({
            message: 'Forbidden: Contributors only'
        });
    }

    return next();
}

export async function validateTrustCircle(req, res, next) {
    const { name, description } = req.body || {};

    if (!name || !description) {
        return res.status(400).json({
            message: 'name and description are required'
        });
    }

    return next();
}