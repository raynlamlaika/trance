import express from 'express';
import authRoutes from './routes/auth.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT;
const CORS_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: CORS_ORIGINS,
    credentials: true
}));

app.use('/auth', authRoutes);


app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});


// app.get('/dashboard', (req, res) => {
//     res.send(`<h1>Dashboard</h1><p>Welcome to the dashboard!</p>`);
// });

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});

