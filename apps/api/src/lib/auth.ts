import type {NextFunction, Request, Response} from 'express';
import jwt from 'jsonwebtoken';

export type AuthedUser = {id: string; email: string; role: 'Admin' | 'Member'};

declare global {
  namespace Express {
    interface Request {
      user?: AuthedUser;
    }
  }
}

const secret = () => {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET not set');
  return s;
};

export const signToken = (payload: AuthedUser): string =>
  jwt.sign(payload, secret(), {expiresIn: process.env.JWT_EXPIRES_IN ?? '7d'} as jwt.SignOptions);

export const verifyToken = (token: string): AuthedUser => jwt.verify(token, secret()) as AuthedUser;

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({error: 'missing or malformed Authorization header'});
  }
  try {
    req.user = verifyToken(header.slice('Bearer '.length));
    next();
  } catch {
    res.status(401).json({error: 'invalid or expired token'});
  }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'Admin') return res.status(403).json({error: 'admin only'});
  next();
};
