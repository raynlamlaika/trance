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
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
            id: decoded.id,
            username: decoded.username,
            email: decoded.email,
            role: decoded.role
        };
        return next();
    } catch (error) {
        console.log("this is the token that getto be not accepted", token);
        console.log("this is secret", process.env.JWT_SECRET);
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
}

export function isContributor(req, res, next) {
    console.log('pass to the next meddleware t chekck on role');
    console.log('User role:', req.user?.role);
    if (!req.user) {
        return res.status(401).json({
            message: 'Unauthorized role not contrubutor'
        });
    }
    if (req.user.role !== 'contributor') {
        return res.status(403).json({
            message: 'Forbidden: Contributors only'
        });
    }
    console.log('User is a contributor:', req.user);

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