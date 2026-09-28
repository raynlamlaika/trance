import { prisma } from '../lib/prisma.js';
import bcrypt from 'bcrypt';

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
            password_hash: passwordHash
        }
    });

    return user;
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

    return user;
}

export async function logout(user) {
    const updatedUser = await prisma.users.update({
        where: {
            id: user.id
        },
        data: {
            refreshToken: null
        }
    });

    return updatedUser;
}

export async function refresh(req) {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        res.status(401).json({ message: 'Refresh token not found' });
    }

    const user = await prisma.users.findFirst({
        where: {
            refreshToken: refreshToken
        }
    });

    if (!user) {
        res.status(400).json({ message: 'User not found' });
    }

    return user;
}

export async function logoutAll(user) {
    const updatedUser = await prisma.users.update({
        where: {
            id: user.id
        },
        data: {
            refreshToken: null
        }
    });
    if (!updatedUser) {
        res.status(400).json({ message: 'User not found' });
    }

    return updatedUser;
}