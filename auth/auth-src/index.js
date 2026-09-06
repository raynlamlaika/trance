const express = require('express');
const path = require('path');
const jsonWebToken = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const { Pool } = require('pg');
const { body, validationResult } = require('express-validator');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
const app = express();
app.use(express.json());
app.use(cookieParser());


const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// database connection

async function connectToDatabase(query) {
    try {
        const client = await pool.connect();
        const result = await client.query(query);
        client.release();
        return result;
    } catch (err) {
        console.error('Error connecting to the database', err);
    }
}



// need to add password hased 
app.post('/auth/register',
    [
        body('email').isEmail().withMessage('Invalid email address'), 
        body('name')
            .optional({ nullable: true })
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
    const username = req.body.username || req.body.name;
    console.log(`this is the mail ${req.body.email}  Name ${username}`);
    // check if email or name already exists in the database
    if (req.body.email && req.body.name) {
        const emailQuery = `SELECT * FROM users WHERE email = '${req.body.email}'`;
        const nameQuery = `SELECT * FROM users WHERE name = '${req.body.name}'`;
        const emailResult = await connectToDatabase(emailQuery);
        const nameResult = await connectToDatabase(nameQuery);
        if (emailResult.rows.length > 0) {
            return res.status(400).json({ message: 'Email already exists' });
        }
        if (nameResult.rows.length > 0) {
            return res.status(400).json({ message: 'Name already exists' });
        }
    }
    await connectToDatabase(`INSERT INTO users (email, name, username) VALUES ('${req.body.email}', '${req.body.name}', '${req.body.username}')`);
    res.status(200).json({ message: 'Registration successful' });

})


app.post('/auth/login',
    [
        body('email').isEmail().withMessage('Invalid email address'), 
        body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    ],
    async (req, res) =>{

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    console.log(`this is the mail ${req.body.email}  Name ${req.body.username}  password ${req.body.password}`);
    console.log(`still in cache of the database`);
    console.log(`check if email || name all ready exist in the database`);
    res.status(200).json({ message: 'Login successful' });
})





app.listen(process.env.AUTH_PORT || 3000, () => {
    console.log(`Server is running on port ${process.env.AUTH_PORT || 3000}`);
});