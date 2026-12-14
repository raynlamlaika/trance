import * as authService from '../services/auth.service.js';
import { deleteUserById } from '../services/user-deletion.service.js';
import * as FriendService from '../services/friend.service.js';
import { getUsersPresence, notifyUser } from '../services/notification.service.js';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';

dotenv.config();

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000,
    path : '/'
};

const cookieOptionsRef = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path : '/auth'
};

export async function register(req, res, next) {
    try {
        const result = await authService.register(req.body);

        res.cookie('refreshToken', result.refreshToken, cookieOptionsRef);
        res.cookie('accessToken', result.accessToken, cookieOptions);

        res.status(200).json({
            user: result.user,
            accessToken: result.accessToken
        });
    } catch (err) {
        if (err.code === 'P2002' && err.meta?.target?.includes('email')) {
            return res.status(400).json({ message: 'Email already exists' });
        }
        if (err.code === 'P2002' && err.meta?.target?.includes('username')) {
            return res.status(400).json({ message: 'Username already exists' });
        }
        res.status(err.attemptsRemaining === 0 ? 429 : 400).json({
            message: err.message,
            ...(err.attemptsRemaining !== undefined ? { attemptsRemaining: err.attemptsRemaining } : {}),
        });
    }
}

export async function login(req, res, next) {
    try {
        const result = await authService.login(req.body);

        res.cookie('refreshToken', result.refreshToken, cookieOptionsRef);
        res.cookie('accessToken', result.accessToken, cookieOptions);

        res.status(200).json({
            user: result.user,
            accessToken: result.accessToken
        });
    } catch (err) {
        if (err.statusCode === 401) {
            return res.status(401).json({ message: err.message });
        }
        return next(err);
    }
}


export async function changeUserRole(req, res, next) {
    try {
        const { userId, newRole } = req.body;
        const result = await authService.changeUserRole(userId, newRole);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function adminDeleteUser(req, res) {
    const userId = Number(req.params.id);

    if (!Number.isSafeInteger(userId) || userId < 1) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }

    try {
        const result = await deleteUserById(userId, { actorId: req.user.id });
        return res.status(200).json({
            message: 'User deleted',
            propagation: result.propagation,
        });
    } catch (error) {
        return res.status(error.statusCode || error.status || 400).json({ message: error.message });
    }
}

export async function adminSetUserFrozen(req, res) {
    const userId = Number(req.params.id);

    if (!Number.isSafeInteger(userId) || userId < 1) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }

    try {
        const user = await authService.setUserFrozen(
            userId,
            req.body?.frozen
        );
        return res.status(200).json({ id: user.id, status: user.status });
    } catch (error) {
        return res.status(error.status || 400).json({ message: error.message });
    }
}


export async function logout(req, res, next) {
    try {
        await authService.logout(req.cookies.refreshToken);
        res.clearCookie('refreshToken', cookieOptionsRef);
        res.clearCookie('accessToken', cookieOptions);
        res.status(204).send();
    } catch (err) {
        console.error('Logout error:', err);
        res.status(400).json({ message: err.message });
    }
}

export async function refresh(req, res, next) {
    try {
        const result = await authService.refresh(req);
        const accessToken = generateAccessToken(result);
        res.cookie('accessToken', accessToken, cookieOptions);
    //     res.status(200).json({
    //         accessToken
    //     });
    // } catch (err) {
    //     res.status(400).json({ message: err.message });
    // }
        return res.status(200).json({ accessToken });
    } catch {
        res.clearCookie('refreshToken', cookieOptionsRef);
        return res.status(204).send();
    }
}

export async function logoutAll(req, res, next) {
    try {
        await authService.logoutAll(req.user, req.cookies.refreshToken);
        res.status(204).send();
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function getMe(req, res, next) {
    try {
        const result = await authService.getMe(req.user);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function updateMe(req, res, next) {
    try {
        const result = await authService.updateMe(req.user, req.body);
        res.status(200).json(result);
    } catch (err) {
        if (err.code === 'P2002' && err.meta?.target?.includes('email')) {
            return res.status(409).json({ message: 'E-mail already in use' });
        }
        res.status(400).json({ message: err.message });
    }
}

export async function deleteMe(req, res, next) {
    try {
        await authService.deleteMe(req.user);
        res.status(204).send();
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function verifyEmail(req, res, next) {
    try {
        const { email, code } = req.body;
        const result = await authService.verifyEmail(email, code);

        res.status(200).json(result);
    } catch (err) {
        res.status(err.attemptsRemaining === 0 ? 429 : 400).json({
            message: err.message,
            ...(err.attemptsRemaining !== undefined ? { attemptsRemaining: err.attemptsRemaining } : {}),
        });
    }
}


export async function addcontributorrequest(req, res, next) {
    try {
        console.log("addcontributorrequest called with user:", req.user, "and target user ID:", req.params.id);
        const result = await authService.addcontributorrequest(req.user, req.params.id);
        res.status(200).json(result);
    } catch (err) {
        res.status(err.statusCode || 400).json({ message: err.message });
    }
}

export async function sendVerificationCode(req, res, next) {
    try {
        const { email } = req.body;
        const result = await authService.sendVerificationCode(email);

        res.status(200).json(result);
    } catch (err) {
        next(err);
    }
}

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

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, signOptions);
    return accessToken;
}

export function generateAccessToken(user) {
    return generateJWT(
        { ...user, tokenType: 'access' },
        `15m`
    );
}

export function generateRefreshToken(user) {
    return generateJWT(
        { ...user, tokenType: 'refresh' },
        `7d`,
        randomUUID()
    );
}

export async function githubCallback(req, res, next) {
    try {
        const user = req.user;
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        await authService.createSession(user.id, refreshToken);

        res.cookie('refreshToken', refreshToken, cookieOptionsRef);
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000,
            path: '/'
        });
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
        res.redirect(new URL('/dashboard', frontendUrl).toString());
    } catch (err) {
        next(err);
    }
}


export async function chnagePassword(req, res) {
    try {
        const { oldPassword, newPassword, confirmNewPassword } = req.body ?? {};
        const result = await authService.changePassword(
            req.user.id,
            oldPassword,
            newPassword,
            confirmNewPassword
        );
        return res.status(200).json(result);
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
}


export async function sendFriendRequest(req, res) {
    try {
        const existingStatus = await FriendService.getFriendStatus(req.user.id, req.body.friendId);
        const result = await FriendService.sendFriendRequest(req.user.id, req.body.friendId);
        if (existingStatus?.status !== 'PENDING') {
            notifyUser(req.body.friendId, {
                type: 'FRIEND_REQUEST',
                title: 'New friend request',
                body: 'You have received a friend request.',
                link: '/friends',
                senderId: req.user.id
            }).catch((error) => console.warn('Could not send friend request notification:', error.message));
        }
        return res.status(200).json(result);
    } catch (err) {
        return res.status(err.statusCode || 400).json({ message: err.message });
    }
}


export async function acceptFriendRequest(req, res) {
    try {
        const result = await FriendService.acceptFriendRequest(req.user.id, req.body.requestId);
        notifyUser(result.requester_id, {
            type: 'FRIEND_REQUEST_ACCEPTED',
            title: 'Friend request accepted',
            body: 'Your friend request has been accepted.',
            link: '/friends',
            senderId: req.user.id
        }).catch((error) => console.warn('Could not send friend acceptance notification:', error.message));
        return res.status(200).json(result);
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
}

export async function rejectFriendRequest(req, res) {
    try {
        const result = await FriendService.rejectFriendRequest(req.user.id, req.body.requestId);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
}

export async function removeFriend(req, res) {
    const friendId = Number(req.params.friendId);
    if (!Number.isInteger(friendId) || friendId <= 0) {
        return res.status(400).json({ message: 'A valid friend ID is required' });
    }

    try {
        const result = await FriendService.removeFriend(req.user.id, friendId);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(err.statusCode || 400).json({ message: err.message });
    }
}

export async function getFriendsListRequested(req, res) {
    try {
        const result = await FriendService.getFriendsListRequested(req.user.id);
        return res.status(200).json(result);
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
}

export async function getFriendsList(req, res) {
    try {
        const result = await FriendService.getFriendsList(req.user.id);
        const presence = await getUsersPresence(result.map((friend) => friend.id));
        res.set('Cache-Control', 'no-store');
        return res.status(200).json(result.map((friend) => ({
            ...friend,
            online: presence.get(friend.id) === true
        })));
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
}

export async function getFriendStatus(req, res) {
    const friendId = Number(req.params.friendId);
    if (!Number.isInteger(friendId) || friendId <= 0) {
        return res.status(400).json({ message: 'A valid friend ID is required' });
    }

    try {
        const relationship = await FriendService.getFriendStatus(req.user.id, friendId);
        return res.status(200).json({
            status: relationship?.status.toLowerCase() || 'none'
        });
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
}


// user advanced permessios;

export async function adminUpdateUser(req, res) {
    const userId = Number(req.params.id);
    if (!Number.isSafeInteger(userId) || userId < 1) return res.status(400).json({ message: 'Invalid user ID' });
    try {
        const user = await authService.adminUpdateUser(req.user.id, userId, req.body);
        notifyUser(userId, {
            type: 'ACCOUNT_UPDATED_BY_ADMIN', title: 'Your account was updated',
            body: 'An administrator updated your profile information.', link: '/profile', senderId: req.user.id,
        }).catch((e) => console.warn('Could not send account update notification:', e.message));
        return res.status(200).json(user);
    } catch (err) {
        if (err.code === 'P2002') {
            return res.status(409).json({ message: 'E-mail already in use' });
        }
        return res.status(err.statusCode || 400).json({ message: err.message });
    }
}

export async function adminSetUserRole(req, res) {
    const userId = Number(req.params.id);
    if (!Number.isSafeInteger(userId) || userId < 1) return res.status(400).json({ message: 'Invalid user ID' });
    try {
        const user = await authService.adminChangeUserRole(req.user.id, userId, req.body.role);
        notifyUser(userId, {
            type: 'ROLE_CHANGED', title: 'Your role changed',
            body: user.role === 'admin' ? 'You are now an administrator.' : 'You are no longer an administrator.',
            link: '/profile', senderId: req.user.id,
        }).catch((e) => console.warn('Could not send role change notification:', e.message));
        return res.status(200).json({ id: user.id, role: user.role });
    } catch (err) {
        return res.status(err.statusCode || 400).json({ message: err.message });
    }
}