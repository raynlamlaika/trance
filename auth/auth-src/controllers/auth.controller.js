import * as authService from '../services/auth.service.js';

const cockieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000 // 1 day
};


export async function register(req, res, next) {
    try {
        const result = await authService.register(req.body);

        res.status(201).json(result, cockieOptions);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function login(req, res, next) {
    try {
        const result = await authService.login(req.body);

        res.status(200).json(result, cockieOptions);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function logout(req, res, next) {
    try {
        await authService.logout(req.user);

        res.status(204).send();
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function refresh(req, res, next) {
    try {
        const result = await authService.refresh(req);

        res.status(200).json(result, cockieOptions);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

export async function logoutAll(req, res, next) {
    try {
        await authService.logoutAll(req.user);

        res.status(204).send();
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}