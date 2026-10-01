import { prisma } from '../lib/prisma.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { generateJWT } from '../controllers/auth.controller.js';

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
    const token = generateJWT({ email: data.email, id: existingUser?.id , username: data.username });

    const user = await prisma.users.create({
        data: {
            username: data.username,
            email: data.email,
            password_hash: passwordHash,

            user_sessions: {
                create: {
                    session_token: token,
                    expires_at: new Date(
                        Date.now() + 7 * 24 * 60 * 60 * 1000
                    )
                }
            }
        }
    });

    return {user, token};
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
    const token = generateJWT({ email: user.email, id: user.id , username: user.username });
    const updatedUser = await prisma.users.update({
        where: {
            id: user.id
        },
        data: {
            user_sessions: {
                create: {
                    session_token: token,
                    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                }
            }
        }
    });
    return {user, token};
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
