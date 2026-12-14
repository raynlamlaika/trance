import { body ,validationResult} from 'express-validator';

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
        .withMessage('Username must be between 3 and 20 characters long')
        .matches(/^[A-Za-z0-9_-]{3,20}$/)
        .withMessage('Username must be 3–20 characters and use only letters, numbers, underscores, or hyphens'),
    body('role')
        .optional()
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
        .trim()
        .custom(value => value === '' || (
            /^\+212[5-7]\d{8}$/.test(value) && !/^\+212(\d)\1{8}$/.test(value)
        ))
        .withMessage('Enter a valid Moroccan number with 9 digits after +212'),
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

export const roleChangeSchema = [
    body('role')
        .isIn(['user', 'admin'])
        .withMessage('Role must be "user" or "admin"'),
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
