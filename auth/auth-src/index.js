import express from 'express';
import authRoutes from './routes/auth.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';


const PORT = process.env.PORT;

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({credentials: true, origin: 'http://localhost:5173'})); 

app.use('/auth', authRoutes);


app.get('/dashboard', (req, res) => {
    res.send(`<h1>Dashboard</h1><p>Welcome to the dashboard!</p>`);
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});














// import express from 'express';
// import jsonWebToken from 'jsonwebtoken';
// import bcrypt from 'bcrypt';
// import cookieParser from 'cookie-parser';
// import { Pool } from 'pg';
// import { body, validationResult } from 'express-validator';
// import dotenv from 'dotenv';
// import { prisma } from './lib/prisma.js';
// import crypto from 'crypto';
// import passport from './lib/passport.js';
// import { Strategy as GoogleStrategy } from 'passport-google-oauth20';


// // const authRoutes = require('./routes.js'); 


// dotenv.config();

// const app = express();
// app.use(express.json());
// app.use(cookieParser());
// app.use(passport.initialize());

// const coockieParams =
// {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === 'production',
//     sameSite: 'lax',
//     maxAge: 24 * 60 * 60 * 1000 // 1 day in milliseconds
// }

// const pool = new Pool({
//     user: process.env.DB_USER,
//     host: process.env.DB_HOST,
//     database: process.env.DB_NAME,
//     password: process.env.DB_PASSWORD,
//     port: process.env.DB_PORT,
// });

// async function connectToDatabase(query, values = []) {
//     const client = await pool.connect();

//     try {
//         return await client.query(query, values);
//     }
//     catch (err) {
//         console.error('Database query error:', err);
//         throw err;
//     }
//     finally {
//         client.release();
//     }
// }

// async function addUserWithPrisma(email, username, passwordHash) {
//     try {
//         const newUser = await prisma.users.create({
//             data:{
//                 email,
//                 username,
//                 password_hash: passwordHash
//             }
//         })
//         return newUser;
//     } catch (error) {
//         console.error('Error adding user with Prisma:', error);
//         throw error;
//     }
// }

// async function getUserByEmailOrUsername(email, username) {
//     try {
//         const user = await prisma.users.findFirst({
//             where: {
//                 OR: [
//                     { email },
//                     { username }
//                 ]
//             }
//         });
//         return user;
//     } catch (error) {
//         console.error('Error fetching user with Prisma:', error);
//         return null;
//     }
// }

// async function emailUsernameExists(email, username) {
//     const emailUser = email
//         ? await prisma.users.findUnique({ where: { email } })
//         : null;

//     const usernameUser = username
//         ? await prisma.users.findUnique({ where: { username } })
//         : null;

//     return {
//         emailExists: !!emailUser,
//         usernameExists: !!usernameUser
//     };
// }


// async function addUserTokenPrisma(userId, token) {
//     const userSession = await prisma.user_sessions.create({
//         data: {
//             user_id: userId,
//             session_token: token,
//             expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 day from now
//         }
//     });
//     return userSession;
// }

// async function createAuthSession(user, res) {
//     const JWT_SECRET = process.env.JWT_SECRET || '';

//     if (!JWT_SECRET) {
//         throw new Error('server error: JWT secret is not defined');
//     }

//     const token = jsonWebToken.sign(
//         { email: user.email, username: user.username },
//         JWT_SECRET,
//         { expiresIn: '1d', jwtid: crypto.randomUUID() }
//     );

//     const userSession = await addUserTokenPrisma(user.id, token);

//     if (!userSession) {
//         throw new Error('Failed to create user session Try again later');
//     }

//     res.cookie('token', token, coockieParams);

//     return token;
// }
// // need to add password hased 
// app.post('/auth/register',
//     // Express-Validator middleware                                                      #SHOULD BE OPTIMIZED MORE
//     [
//         body('email').isEmail().withMessage('Invalid email address'), 
//         body('password')
//             .isString()
//             .withMessage('Password must be a string')
//             .isLength({ min: 8 })
//             .withMessage('Password must be at least 8 characters long'),
//         body('name').isString().withMessage('Name must be a string')
//             .isLength({ min: 3, max: 20 }).withMessage('Name must be between 3 and 20 characters long')
//             .optional({ nullable: false }),
//         body('username')
//             .isLength({ min: 3, max: 20 }).withMessage('Username must be between 3 and 20 characters long')
//             .isString().withMessage('Username must be a string')
//             .isAlphanumeric().withMessage('Username must be alphanumeric')
//             .optional({ nullable: false })
//     ],
//     async (req, res) => {
//     const errors = validationResult(req); // check for validation errors
//     if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//     }
//     let {name , email, username, password} = req.body || {};
//     const derivedUsername = (username || name || email?.split('@')[0] || '')
//         .toString()
//         .trim()
//         .toLowerCase()
//         .replace(/[^a-z0-9]/g, '')
//         .slice(0, 20);

//     if (!derivedUsername || derivedUsername.length < 3) {
//         return res.status(400).json({
//             message: 'Username is required and must be at least 3 alphanumeric characters long'
//         });
//     }

//     console.log(`this is the mail ${email}  Name ${name}  username ${username}`);
//     const { usernameExists, emailExists } =
//     await emailUsernameExists(email, derivedUsername);

//     if (emailExists) {
//         return res.status(409).json({
//             message: 'Email already exists'
//         });
//     }

//     if (usernameExists) {
//         return res.status(409).json({
//             message: 'Username already exists'
//         });
//     }
//     // Hash the password
//     const hasedPassword = await bcrypt.hash(password, 10);

//     const newUser = await addUserWithPrisma(email, derivedUsername, hasedPassword);
//     if (!newUser) {
//         return res.status(500).json({ message: 'Failed to register user Try again later' });
//     }

//     const token = await createAuthSession(newUser, res);

//     return res.status(200).json({ 
//     message: 'Registration successful',
//     user: { username: derivedUsername , email: req.body.email },
//     token
//     });
// })




// const handlePassportLogin = (strategy) => {
//     return (req, res, next) => {
//         passport.authenticate(strategy, { session: false }, async (err, user, info) => {
//             if (err) {
//                 return next(err);
//             }

//             if (!user) {
//                 return res.status(401).json({ message: info?.message || 'Invalid credentials' });
//             }

//             try {
//                 const token = await createAuthSession(user, res);
//                 return res.status(200).json({
//                     message: 'Login successful',
//                     user: { username: user.username, email: user.email },
//                     token
//                 });
//             } catch (error) {
//                 return next(error);
//             }
//         })(req, res, next);
//     };
// };

// app.post('/api/auth/login', handlePassportLogin('local'));





// passport.use(
//     new GoogleStrategy(
//         {
//             clientID: process.env.GOOGLE_CLIENT_ID,
//             clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//             callbackURL: process.env.GOOGLE_CALLBACK_URL
//         },
//         async (_accessToken, _refreshToken, profile, done) => {
//             try {
//                 const email = profile.emails?.[0]?.value?.toLowerCase() || null;
//                 const baseUsername = (
//                     profile.displayName ||
//                     `google_${profile.id}`
//                 )
//                     .toLowerCase()
//                     .replace(/[^a-z0-9]/g, '')
//                     .slice(0, 20) || `google${profile.id}`.slice(0, 20);

//                 const orConditions = [{ google_id: profile.id }];
//                 if (email) {
//                     orConditions.push({ email });
//                 }

//                 let user = await prisma.users.findFirst({
//                     where: { OR: orConditions }
//                 });

//                 if (!user) {
//                     let username = baseUsername;
//                     let suffix = 1;
//                     while (await prisma.users.findUnique({ where: { username } })) {
//                         const maxBaseLength = Math.max(3, 20 - String(suffix).length);
//                         username = `${baseUsername.slice(0, maxBaseLength)}${suffix}`;
//                         suffix += 1;
//                     }

//                     user = await prisma.users.create({
//                         data: {
//                             email,
//                             username,
//                             google_id: profile.id,
//                             email_verified: true,
//                             password_hash: null
//                         }
//                     });
//                 } else if (user.google_id !== profile.id || !user.email_verified) {
//                     user = await prisma.users.update({
//                         where: { id: user.id },
//                         data: {
//                             google_id: profile.id,
//                             email_verified: true
//                         }
//                     });
//                 }

//                 return done(null, user);
//             } catch (error) {
//                 return done(error);
//             }
//         }
//     )
// );

// app.get(
//     "/google",
//     passport.authenticate("google", {
//         scope: ["openid", "profile", "email"],
//         session: false
//     })
// );

// app.get(
//     "/google/callback",
//     passport.authenticate("google", {
//         session: false,
//         failureRedirect: "/login"
//     }),
//     async (req, res, next) => {
//         try {
//             const token = await createAuthSession(req.user, res);
//             return res.status(200).json({
//                 message: 'Google login successful',
//                 user: { username: req.user.username, email: req.user.email },
//                 token
//             });
//         } catch (error) {
//             return next(error);
//         }
//     }
// );
// app.get('/', (req, res) => {
//     res.send('<a href="/google">Login with Google</a>logg in ajami</a>');
// });


// app.listen(process.env.AUTH_PORT, () => {
//     console.log(`Server is running on port ${process.env.AUTH_PORT}`);
// });