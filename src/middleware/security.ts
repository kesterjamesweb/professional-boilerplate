
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from '../env';

const allowedOrigins = [config.frontendUrl];
if (config.isDev) {
    const frontendUrl = new URL(config.frontendUrl);

    if (frontendUrl.hostname === 'localhost') {
        frontendUrl.hostname = '127.0.0.1';
        allowedOrigins.push(frontendUrl.origin);
    } else if (frontendUrl.hostname === '127.0.0.1') {
        frontendUrl.hostname = 'localhost';
        allowedOrigins.push(frontendUrl.origin);
    }
}

// Helmet security middleware
export const helmetMiddleware = helmet({
    contentSecurityPolicy: config.env === 'production' ? undefined : false,
    crossOriginEmbedderPolicy: false,
});

// CORS middleware
export const corsMiddleware = cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
    ],
});

// API rate limiter
export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests, please try again later',
        },
    },
});
