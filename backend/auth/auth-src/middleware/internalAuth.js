import crypto from 'node:crypto';

export function requireInternalToken(req, res, next) {
    const expected = process.env.INTERNAL_SERVICE_TOKEN || '';
    const received = req.get('x-internal-token') || '';

    if (!expected) {
        return res.status(500).json({ message: 'Internal service token is not configured' });
    }

    const expectedBuffer = Buffer.from(expected);
    const receivedBuffer = Buffer.from(received);

    if (
        expectedBuffer.length !== receivedBuffer.length ||
        !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
        return res.status(401).json({ message: 'Invalid internal token' });
    }

    return next();
}

