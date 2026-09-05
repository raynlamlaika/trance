const express = require('express');
const path = require('path');
const Postgress = require('pg');
const jsonWebToken = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const { body, validationResult } = require('express-validator');

// dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
app.use(express.json());
app.use(cookieParser());

// const pool = new Postgress.Pool({
//     user: process.env.DB_USER,
//     host: process.env.DB_HOST,
//     database: process.env.DB_NAME,
//     password: process.env.DB_PASSWORD,
//     port: Number(process.env.DB_PORT || 5432),
// });
// function connectToDatabase() {
//     return new Promise((resolve, reject) => {
//         pool.connect((err, client, release) => {
//             if (err) {
//                 reject(err);
//             } else {
//                 resolve({ client, release });
//             }
//         });
//     });
// }


// function Validusername(username) {
//     if (!username || typeof username !== 'string' || username.trim() === '' || username.length < 3 || username.length > 30) {
//         return false;
//     }
//     const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
//     return usernameRegex.test(username);
// }

// function Validemail(email) {
//     if (!email || typeof email !== 'string' || email.trim() === '' || email.length > 50) {
//         return false;
//     }
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
// }

// function Validpassword(password) {
//     if (!password || typeof password !== 'string' || password.trim() === '' || password.length < 8) {
//         return false;
//     }
//     const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
//     return passwordRegex.test(password);
// }

// function isvalidParams(username, email, password)
// {
//     if (!Validusername(username))
//     {
//         return {valid: false, message: 'Invalid username'};
//     }
//     if (!Validemail(email)) {
//         return {valid: false, message: 'Invalid email'};
//     }
//     if (!Validpassword(password)) {
//         return {valid: false, message: 'Invalid password'};
//     }
//     return true;
// }



// app.post('/register', async (req, res) => {
//     const { username , email , password } = req.body;
//     if (isvalidParams(username, email, password)) {
//         return res.status(400).json({ message: isvalidParams(username, email, password).message });
//     }
//     // connect with the database
//     try {
//         const { client, release } = await connectToDatabase();
//         const hashedPassword = await bcrypt.hash(password, 10);
//         const query = 'INSERT INTO users (username, email, password) VALUES ($1, $2, $3)';
//         const values = [username, email, hashedPassword];
//         await client.query(query, values);
//         release();
//         res.status(201).json({ message: 'User registered successfully' });
//     } catch (err) {
//         console.error(err);
//         throw err;
//     }
// });

// app.post('/login', async (req, res) => {
//     const { email, password } = req.body;
//     if (!Validemail(email)) {
//         return res.status(400).json({ message: 'Invalid email' });
//     }
//     if (!Validpassword(password)) {
//         return res.status(400).json({ message: 'Invalid password' });
//     }
    
//     try {
//         const { client, release } = await connectToDatabase();
//         const query = 'SELECT * FROM users WHERE email = $1';
//         const values = [email];
//         const result = await client.query(query, values);
//         release();
//         if (result.rows.length === 0) {
//             return res.status(401).json({ message: 'Invalid email or password' });
//         }
//         const user = result.rows[0];
//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return res.status(401).json({ message: 'Invalid email or password' });
//         }
//         res.status(200).json({ message: 'Login successful' });
//     } catch (err) {
//         console.error(err);
//         throw err;
//     }
// });
// app.post('/logout', async (req, res) => {});


// app.post('/logout', async (req, res) => {});




//routes of : getter of the database name email



// routes of : changer of the database name email


// routes of : eraser of the database name email





// connect to the database and check if the email or username already exists in the database







// regestering endointes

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
    console.log(`check if email || name all ready exist in the database`);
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