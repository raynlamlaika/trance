import { body ,validationResult} from 'express-validator';
import { prisma } from '../lib/prisma.js';
import express from 'express';

export const loginValidation = [
    body('email')
        .isString()
        .withMessage('Email must be a string')
        .isEmail()
        .withMessage('Invalid email address'),

    body('password')
        .isString()
        .withMessage('Password must be a string')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long')
];

export const registerValidation = [
    body('email')
        .isString()
        .withMessage('Email must be a string')
        .isEmail()
        .withMessage('Invalid email address'),

    body('password')
        .isString()
        .withMessage('Password must be a string')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long'),

    body('username')
        .isString()
        .withMessage('Username must be a string')
        .isLength({ min: 3, max: 20 })
        .withMessage('Username must be between 3 and 20 characters long'),
    body('role')
        .isIn(['user'])
        .withMessage('Invalid role')
];


export const updateUserSchema = [
    body('email')
        .optional()
        .isString()
        .withMessage('Email must be a string')
        .isEmail()
        .withMessage('Invalid email address'),

    body('username')
        .optional()
        .isString()
        .withMessage('Username must be a string')
        .isLength({ min: 3, max: 20 })
        .withMessage('Username must be between 3 and 20 characters long'),

    body('password')
        .optional()
        .isString()
        .withMessage('Password must be a string')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long'),
    body('role')
        .optional(true)
        .isIn(['user', 'admin'])
        .withMessage('Invalid role'),
    body('phone')
        .optional(true)
        .isString()
        .withMessage('Phone must be a string')
        .isLength({ max: 15 })
        .withMessage('Phone must be at most 15 characters long')
        .matches(/^\+?[1-9]\d{0,14}$/)
        .withMessage('Invalid phone number'),
    body('bio')
        .optional(true)
        .isString()
        .withMessage('Bio must be a string')
        .isLength({ max: 200 })
        .withMessage('Bio must be at most 200 characters long'),
    body('next_surf')
        .optional(true)
        .isString()
        .withMessage('Next Surf must be a string')
        .isLength({ max: 200 })
        .withMessage('Next Surf must be at most 200 characters long')
];

export function validate(validations) {
    return async (req, res, next) => {
        await Promise.all(
            validations.map(validation => validation.run(req))
        );

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            const firstError = errors.array()[0];

            return res.status(400).json({
                message: firstError?.msg || 'Validation failed',
                errors: errors.array()
            });
        }
        next();
    };
}



export function validationDic(req, res, next) {
    const data = req.body;

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return res.status(400).json({ error: "Expected a JSON object (dictionary)" });
    }
    if (data.id === undefined || typeof data.id !== 'number') {
        return res.status(400).json({ error: "Missing or invalid 'id' field. It should be a number." });
    }

    return next();
}


export async function middelewareFP(req, res, next) {
    try {
        const email = String(req.body?.email ?? '').trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ error: "Invalid email address" });
        }

        const user = await prisma.users.findUnique({
            where: { email }
        });

        if (!user) {
            return res.status(404).json({ error: "User Email not found" });
        }

        req.body.email = email;
        return next();
    } catch (error) {
        console.error("middelewareFP error:", error);
        return res.status(500).json({ error: "Forgot password middleware error" });
    }
}