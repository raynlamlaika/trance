import express from 'express';
import session from 'express-session';
import passport from './lib/passport.js';
import authRoutes from './routes/auth.routes.js';
import internalRoutes from './routes/internal.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { startFriendMessageNotifications } from './services/friend-chat-notifications.service.js';
import { attachFriendChat } from './services/friend-chat-socket.service.js';

dotenv.config();

const PORT = process.env.PORT;
const CORS_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const app = express();
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(express.json());
app.use(cookieParser());
app.use(session({
    name: 'oauth.state',
    secret: process.env.OAUTH_SESSION_SECRET || process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 10 * 60 * 1000,
    },
}));
app.use(passport.initialize());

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


const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    startFriendMessageNotifications();
});
attachFriendChat(server, CORS_ORIGINS);
