import express from 'express';
import jsonWebToken from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import cookieParser from 'cookie-parser';
import { Pool } from 'pg';
import { body, validationResult } from 'express-validator';
import dotenv from 'dotenv';
import { prisma } from './lib/prisma.js';
import crypto from 'crypto';
import passport from './lib/passport.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

const coockieParams =
{
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000 // 1 day in milliseconds
}

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function connectToDatabase(query, values = []) {
    const client = await pool.connect();

    try {
        return await client.query(query, values);
    }
    catch (err) {
        console.error('Database query error:', err);
        throw err;
    }
    finally {
        client.release();
    }
}

async function addUserWithPrisma(email, username, passwordHash) {
    try {
        const newUser = await prisma.users.create({
            data:{
                email,
                username,
                password_hash: passwordHash
            }
        })
        return newUser;
    } catch (error) {
        console.error('Error adding user with Prisma:', error);
        throw error;
    }
}

async function getUserByEmailOrUsername(email, username) {
    try {
        const user = await prisma.users.findFirst({
            where: {
                OR: [
                    { email },
                    { username }
                ]
            }
        });
        return user;
    } catch (error) {
        console.error('Error fetching user with Prisma:', error);
        return null;
    }
}

async function emailUsernameExists(email, username) {
    const emailUser = email
        ? await prisma.users.findUnique({ where: { email } })
        : null;

    const usernameUser = username
        ? await prisma.users.findUnique({ where: { username } })
        : null;

    return {
        emailExists: !!emailUser,
        usernameExists: !!usernameUser
    };
}


async function addUserTokenPrisma(userId, token) {
    const userSession = await prisma.user_sessions.create({
        data: {
            user_id: userId,
            session_token: token,
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 day from now
        }
    });
    return userSession;
}

async function createAuthSession(user, res) {
    const JWT_SECRET = process.env.JWT_SECRET || '';

    if (!JWT_SECRET) {
        throw new Error('server error: JWT secret is not defined');
    }

    const token = jsonWebToken.sign(
        { email: user.email, username: user.username },
        JWT_SECRET,
        { expiresIn: '1d', jwtid: crypto.randomUUID() }
    );

    const userSession = await addUserTokenPrisma(user.id, token);

    if (!userSession) {
        throw new Error('Failed to create user session Try again later');
    }

    res.cookie('token', token, coockieParams);

    return token;
}
// need to add password hased 
app.post('/auth/register',
    // Express-Validator middleware                                                      #SHOULD BE OPTIMIZED MORE
    [
        body('email').isEmail().withMessage('Invalid email address'), 
       body('password')
            .isString()
            .withMessage('Password must be a string')
            .isLength({ min: 8 })
            .withMessage('Password must be at least 8 characters long'),
        body('name').isString().withMessage('Name must be a string')
            .isLength({ min: 3, max: 20 }).withMessage('Name must be between 3 and 20 characters long')
            .optional({ nullable: false }),
        body('username')
            .isLength({ min: 3, max: 20 }).withMessage('Username must be between 3 and 20 characters long')
            .isString().withMessage('Username must be a string')
            .isAlphanumeric().withMessage('Username must be alphanumeric')
            .optional({ nullable: false })
    ],
    async (req, res) => {
    const errors = validationResult(req); // check for validation errors
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    let {name , email, username, password} = req.body || {};
    const derivedUsername = (username || name || email?.split('@')[0] || '')
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 20);

    if (!derivedUsername || derivedUsername.length < 3) {
        return res.status(400).json({
            message: 'Username is required and must be at least 3 alphanumeric characters long'
        });
    }

    console.log(`this is the mail ${email}  Name ${name}  username ${username}`);
    const { usernameExists, emailExists } =
    await emailUsernameExists(email, derivedUsername);

    if (emailExists) {
        return res.status(409).json({
            message: 'Email already exists'
        });
    }

    if (usernameExists) {
        return res.status(409).json({
            message: 'Username already exists'
        });
    }
    // Hash the password
    const hasedPassword = await bcrypt.hash(password, 10);

    const newUser = await addUserWithPrisma(email, derivedUsername, hasedPassword);
    if (!newUser) {
        return res.status(500).json({ message: 'Failed to register user Try again later' });
    }

    const token = await createAuthSession(newUser, res);

    return res.status(200).json({ 
    message: 'Registration successful',
    user: { username: derivedUsername , email: req.body.email },
    token
    });
})

// app.post('/auth/login',
//     // Express-Validator middleware                                                      #SHOULD BE OPTIMIZED MORE
//     [
//         body('username')
//             .isLength({ min: 3, max: 20 }).withMessage('Username must be between 3 and 20 characters long')
//             .isString().withMessage('Username must be a string')
//             .isAlphanumeric().withMessage('Username must be alphanumeric'),
//         body('email')
//             .isString()
//             .withMessage('Email must be a string')
//             .isEmail()
//             .withMessage('Invalid email address'),
//         body('password')
//             .isString()
//             .withMessage('Password must be a string')
//             .isLength({ min: 8 })
//             .withMessage('Password must be at least 8 characters long')
//     ],
//     async (req, res) =>{
    
//     if (req.cookies?.token) {
//         const JWT_SECRET = process.env.JWT_SECRET || '';
//         if (!JWT_SECRET) {
//             return res.status(500).json({ message: 'server error: JWT secret is not defined' });
//         }
//         try {
//             const decoded = jsonWebToken.verify(req.cookies.token, JWT_SECRET);
//             return res.status(200).json({ message: 'Already logged in', user: decoded });
//         } catch (err) {
//             console.error('Token verification error:', err);
//             // redirect to login page or send an error response
//             return res.status(401).json({ message: 'Invalid token, please log in again' });
//         }
//     }
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//     }
//     let { email, username, password } = req.body || {};
    
//     const {emailExists, usernameExists} = await emailUsernameExists(email, username);
//     if (!emailExists) {
//         return res.status(404).json({ message: 'Email not found' });
//     }
//     if (!usernameExists) {
//         return res.status(404).json({ message: 'User not found' });
//     }
//     const userResult = await getUserByEmailOrUsername(email, username);
//     if (!userResult) {
//         return res.status(404).json({ message: 'User not found' });
//     }
//     // Check if the password is correct
//     const isMatch = await bcrypt.compare(password, userResult.password_hash);
//     if (!isMatch) {
//         return res.status(400).json({ message: 'Invalid password' });
//     }
//     const JWT_SECRET = process.env.JWT_SECRET || '';
//     if (!JWT_SECRET) {
//         return res.status(500).json({ message: 'server error: JWT secret is not defined' });
//     }
//     const token = jsonWebToken.sign({ email, username }, JWT_SECRET, { expiresIn: '1d', jwtid: crypto.randomUUID() });
//     const addUserToken = await addUserTokenPrisma(userResult.id, token);
//     if (!addUserToken) {
//         return res.status(500).json({ message: 'Failed to create user session Try again later' });
//     }
//     res.cookie('token', token, coockieParams);
//     console.log(`this is the mail ${req.body.email}  Name ${req.body.username}  password ${req.body.password}`);
//     res.status(200).json({ message: 'Login successful' });
// })

/*
                    42 OAuth
                       │
                       │
        ┌──────────────┴──────────────┐
        │                             │
   /authorize                       /token
        │                             │
        │                             │
   Login page                 Exchange code
        │                     for access token
        │                             │
        └──────→ callback ←───────────┘
                    │
                    ↓
             Your Express API
                    │
                    ↓
             Find/create user
                    │
                    ↓
             Create your JWT
                    │
                    ↓
          Set HttpOnly cookie 
*/

// const client = new OAuth2Client({
//   server: process.env.OAUTH_SERVER_URL ,
//   clientId: process.env.AuthUID,
//   clientSecret: process.env.AuthSECRET,
//   tokenEndpoint: '/token',
//   authorizationEndpoint: '/authorize',
// });

// app.post('/auth/callback',
//     [
//         body('code').isString().optional({ nullable: false }).withMessage('Code must be a string')

//     ]  
//     , async (req, res) => {
//     }
// );






const handlePassportLogin = (strategy) => {
    return (req, res, next) => {
        passport.authenticate(strategy, { session: false }, async (err, user, info) => {
            if (err) {
                return next(err);
            }

            if (!user) {
                return res.status(401).json({ message: info?.message || 'Invalid credentials' });
            }

            try {
                const token = await createAuthSession(user, res);
                return res.status(200).json({
                    message: 'Login successful',
                    user: { username: user.username, email: user.email },
                    token
                });
            } catch (error) {
                return next(error);
            }
        })(req, res, next);
    };
};

app.post('/api/auth/login', handlePassportLogin('local'));




// app.get('/auth/google', passport.authenticate('google', {
//     scope: ['profile', 'email'],
//     session: false
// }));

// app.get('/api/auth/google', passport.authenticate('google', {
//     scope: ['profile', 'email'],
//     session: false
// }));

// app.get('/auth/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/' }), async (req, res, next) => {
//     try {
//         await createAuthSession(req.user, res);
//         return res.status(200).json({
//             message: 'Google login successful',
//             user: { username: req.user.username, email: req.user.email }
//         });
//     } catch (error) {
//         return next(error);
//     }
// });

// app.get('/api/auth/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/' }), async (req, res, next) => {
//     try {
//         await createAuthSession(req.user, res);
//         return res.status(200).json({
//             message: 'Google login successful',
//             user: { username: req.user.username, email: req.user.email }
//         });
//     } catch (error) {
//         return next(error);
//     }
// });

const handelGoogleCallback = async (req, res, next) => {
    try {
        await createAuthSession(req.user, res);
        return res.status(200).json({
            message: 'Google login successful',
            user: { username: req.user.username, email: req.user.email }
        });
    } catch (error) {
        return next(error);
    }
};


app.get(
    "/google",
    passport.authenticate("google", {
        scope: ["openid", "profile", "email"]
    })
);

app.get(
    "/google/callback",
    passport.authenticate("google", {
        session: false,
        failureRedirect: "/login"
    }),
    (req, res) => {
        // create JWT
        console.log("Google callback successful, user:", req.user);
        handelGoogleCallback(req, res);
    }
);

// router.get("/google",passport.authenticate("google", {scope: ["openid", "profile", "email"]}));

app.listen(process.env.AUTH_PORT, () => {
    console.log(`Server is running on port ${process.env.AUTH_PORT}`);
});