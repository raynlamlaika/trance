import 'dotenv/config';
import express from 'express';
import trustCircleRoutes from './routes/trustcircle.routes.js';
import { internalRouter } from './routes/internal.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { createServer } from 'node:http';
import { attachCircleChat } from './services/circleChat.js';

const PORT = 8080;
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

app.use('/trustcircle', trustCircleRoutes);
app.use('/internal/v1', internalRouter);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({ message: 'Internal Server Error' });
});

const server = createServer(app);
attachCircleChat(server, CORS_ORIGINS);
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
