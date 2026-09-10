import express from 'express';
import path from 'path';
import jsonWebToken from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import cookieParser from 'cookie-parser';
import { Pool } from 'pg';
import { body, validationResult } from 'express-validator';
import dotenv from 'dotenv';
import { prisma } from './lib/prisma.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());

const coockieParams =
{
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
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

// need to add password hased 
app.post('/auth/register',
    // Express-Validator middleware                                                      #SHOULD BE OPTIMIZED MORE
    [
        body('email').isEmail().withMessage('Invalid email address'), 
        body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
        body('name')
            .optional({ nullable: false })
            .isLength({ min: 3, max: 20 }).withMessage('Name must be between 3 and 20 characters long'),
        body('username')
            .optional({ nullable: true })
            .isLength({ min: 3, max: 20 }).withMessage('Username must be between 3 and 20 characters long')
    ],
    async (req, res) =>{

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const {name , email, username, password} = req.body || '';
    if (name === null)
        name = username;

    // hashing vs encrypting the password
    // Hashing is a one-way process, while encryption is a two-way process.
    // For password storage, hashing is the preferred method.
    const hasedPassword = await bcrypt.hash(password, 10);
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, username, and password are required' });
    }
    console.log(`this is the mail ${email}  Name ${name}  username ${username}`);
    // check if email or name already exists in the database
    const JWT_SECRET = process.env.JWT_SECRET || '';
    if (!JWT_SECRET) {
        return res.status(500).json({ message: 'server error: JWT secret is not defined' });
    }
    const emailQuery = `SELECT * FROM users WHERE email = $1`;
    const nameQuery = `SELECT * FROM users WHERE username = $1`;
    const emailResult = await connectToDatabase(emailQuery, [email]);
    const nameResult = await connectToDatabase(nameQuery, [username]);
    if (emailResult.rows.length > 0) {
        return res.status(400).json({ message: 'Email already exists' });
    }
    if (nameResult.rows.length > 0) {
        return res.status(400).json({ message: 'Name already exists' });
    }
    const token = jsonWebToken.sign({ email, username }, JWT_SECRET, { expiresIn: '1d' });
    let ttt = (`email: ${email} | username: ${username} | token: ${token} |`.length)    
    console.log(`-`.repeat(ttt))
    console.log(`|email: ${email} | username: ${username} | token: ${token} |`)
    console.log(`-`.repeat(ttt))
    const insertResult = await connectToDatabase(`INSERT INTO users (email, username, password_hash) VALUES ($1, $2, $3)`, [email, username, hasedPassword]);
    if (insertResult.rowCount === 0) {
        return res.status(500).json({ message: 'Failed to register user Try again later' });
    }
    const tokenInsertResult = await connectToDatabase(`INSERT INTO user_sessions (user_id, session_token, expires_at) VALUES ($1, $2, $3)`, [userResult.rows[0].id, token, new Date(Date.now() + 24 * 60 * 60 * 1000)   ]);
    if (tokenInsertResult.rowCount === 0) {
        return res.status(500).json({ message: 'Failed to create user session Try again later' });
    }
    res.cookie('token', token, cookieParams);
    return res.status(200).json({ 
    message: 'Registration successful',
    user: { username: req.body.username , email: req.body.email } // Optional: Send non-sensitive data
    });
})




app.post('/auth/login',
    // Express-Validator middleware                                                      #SHOULD BE OPTIMIZED MORE
    [
        body('email').isEmail().withMessage('Invalid email address'), 
        body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
        body('token').optional({ nullable: true }).isString().withMessage('Token must be a string')
    ],
    async (req, res) =>{
    
    if (req.cookies && req.cookies.token) {
        const JWT_SECRET = process.env.JWT_SECRET || '';
        if (!JWT_SECRET) {
            return res.status(500).json({ message: 'server error: JWT secret is not defined' });
        }
        try {
            const decoded = jsonWebToken.verify(req.cookies.token, JWT_SECRET);
            return res.status(200).json({ message: 'Already logged in', user: decoded });
        } catch (err) {
            console.error('Token verification error:', err);
            // redirect to login page or send an error response
            return res.status(401).json({ message: 'Invalid token, please log in again' });
        }
    }
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { email, username, password } = req.body || '';
    if (!email || !username || !password) {
        return res.status(400).json({ message: 'Email, username, and password are required' });
    }
    // Check if the user exists in the database
    const userQuery = `SELECT * FROM users WHERE email = $1 OR username = $2`;
    const userResult = await connectToDatabase(userQuery, [email, username]);
    if (userResult.rows.length === 0) {
        return res.status(400).json({ message: 'User not found' });
    }
    // Check if the password is correct
    const isMatch = await bcrypt.compare(password, userResult.rows[0].password_hash);
    if (!isMatch) {
        return res.status(400).json({ message: 'Invalid password' });
    }

    console.log(`this is the mail ${req.body.email}  Name ${req.body.username}  password ${req.body.password}`);
    res.status(200).json({ message: 'Login successful' });
})


app.get("/test-db", async (req, res) => {
    try
    {
        const users = await prisma.users.findMany();

        res.status(200).json({
            message: "Database connected",
            users
        });
    }
    catch (error) {
        console.error("DATABASE ERROR:", error);

        res.status(500).json({
            message: "Database error",
            error: error.message
        });
    }
});

app.listen(process.env.AUTH_PORT, () => {
    console.log(`Server is running on port ${process.env.AUTH_PORT}`);
});