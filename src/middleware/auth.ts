
import { Request, Response, NextFunction, RequestHandler } from 'express';
import { AuthService } from '../services/authService';
import { UnauthorizedError } from '../utils/errors';

export const authenticate: RequestHandler = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        next(new UnauthorizedError('No token provided'));
        return;
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
        next(new UnauthorizedError('No token provided'));
        return;
    }

    AuthService.getUserFromToken(token)
        .then((user) => {
            req.user = user;
            next();
        })
        .catch((error: unknown) => next(error));
};
