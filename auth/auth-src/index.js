const express = require('express');
const path = require('path');
const Postgress = require('pg');
const jsonWebToken = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();

const pool = new Postgress.Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT || 5432),
});

// express middleware
// app.use(express.json());
app.use(cookieParser());

app.listen(process.env.AUTH_PORT || 3000, () => {
    console.log(`Server is running on port ${process.env.AUTH_PORT || 3000}`);
});