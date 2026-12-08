import express from 'express';
import authRoutes from './routes/auth.routes.js';
import internalRoutes from './routes/internal.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config();

const PORT = process.env.PORT;
const CORS_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const app = express();
app.use(express.json());
app.use(cookieParser());
// DELETE the CORS_ORIGINS array setup. 
// Just use this brute-force configuration:

app.use(cors({
    origin: true, 
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));
app.use('/auth', authRoutes);
app.use('/internal', internalRoutes);


app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});


app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
