import { prisma } from '../lib/prisma.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { generateAccessToken, generateRefreshToken } from '../controllers/auth.controller.js';

export async function register(data) {
    const existingUser = await prisma.users.findUnique({
        where: {
            email: data.email
        }
    });

    if (existingUser) {
        throw new Error('User already exists');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    
    const user = await prisma.users.create({
        data: {
            username: data.username,
            email: data.email,
            role: data.role || 'user',
            password_hash: passwordHash
        }
    });
    const refreshToken = generateRefreshToken({ email: user.email, id: user.id, username: user.username });
    const accessToken = generateAccessToken({ email: user.email, id: user.id, username: user.username });
    
    await prisma.user_sessions.create({
        data: {
            user_id: user.id,
            session_token: refreshToken,
            expires_at: new Date(Date.now() + 604800000)
        }
    });
    return {user, accessToken, refreshToken};
}

export async function login(data) {
    const user = await prisma.users.findUnique({
        where: {
            email: data.email
        }
    });

    if (!user) {
        throw new Error('User not found');
    }

    const isPasswordValid = await bcrypt.compare(
        data.password,
        user.password_hash
    );

    if (!isPasswordValid) {
        throw new Error('Invalid password');
    }
    const accessToken = generateAccessToken({ email: user.email, id: user.id, username: user.username });
    const refreshToken = generateRefreshToken({ email: user.email, id: user.id, username: user.username });
    const updatedUser = await prisma.users.update({
        where: {
            id: user.id
        },
        data: {
            user_sessions: {
                create: {
                    session_token: refreshToken,
                    expires_at: new Date(Date.now() + 604800000)
                }
            }
        }
    });
    return {updatedUser, accessToken, refreshToken};
}

export async function logout(refreshToken) {
    if (!refreshToken) {
        throw new Error('Refresh token not found');
    }
    await prisma.user_sessions.delete({
        where: {
            session_token: refreshToken
        }
    });
}

export async function createSession(userId, refreshToken) {
    return prisma.user_sessions.create({
        data: {
            user_id: userId,
            session_token: refreshToken,
            expires_at: new Date(Date.now() + 604800000)
        }
    });
}


export async function refresh(req) {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        throw new Error('Refresh token not found');
    }

    
    const session = await prisma.user_sessions.findUnique({
        where: {
            session_token: refreshToken
        },
        include: {
            users: true
        }
    });

    if (!session) {
        throw new Error('Invalid refresh token');
    }

    if (session.expires_at < new Date()) {
        throw new Error('Refresh token expired');
    }

    return session.users;
}


export async function logoutAll(user, refreshToken) {
    if (!refreshToken) {
        throw new Error('Refresh token not found');
    }
    await prisma.user_sessions.deleteMany({
        where: {
            user_id: user.id
        }
    });
}

export async function getMe(user) {
    const me = await prisma.users.findUnique({
        where: {
            id: user.id
        }
    });

    if (!me) {
        throw new Error('User not found');
    }

    return me;
}

export async function updateMe(user, data) {
    const updatedUser = await prisma.users.update({
        where: {
            id: user.id
        },
        data: {
            username: data.username,
            email: data.email
        }
    });

    if (!updatedUser) {
        throw new Error('User not found');
    }

    return updatedUser;
}

export async function deleteMe(user) {
    const deletedUser = await prisma.users.delete({
        where: {
            id: user.id
        }
    });

    if (!deletedUser) {
        throw new Error('User not found');
    }

    return deletedUser;
}
