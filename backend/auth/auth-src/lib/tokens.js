import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';

export function generateJWT(user, expiresIn, jwtId) {
    const payload = {
        id: user.id,
        email: user.email,
        username: user.username,
        tokenType: user.tokenType,
        role: user.role
    };

    const signOptions = { expiresIn };
    if (jwtId) {
        signOptions.jwtid = jwtId;
    }

    return jwt.sign(payload, process.env.JWT_SECRET, signOptions);
}

export function generateAccessToken(user) {
    return generateJWT(
        { ...user, tokenType: 'access' },
        '15m'
    );
}

export function generateRefreshToken(user) {
    return generateJWT(
        { ...user, tokenType: 'refresh' },
        '7d',
        randomUUID()
    );
}
