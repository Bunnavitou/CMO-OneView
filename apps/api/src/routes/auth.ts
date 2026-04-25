import express from 'express';
import bcrypt from 'bcryptjs';
import {prisma} from '../lib/prisma.js';
import {requireAuth, signToken} from '../lib/auth.js';

export const authRouter = express.Router();

authRouter.post('/register', async (req, res) => {
  try {
    const {email, password, name, role} = req.body as {
      email?: string;
      password?: string;
      name?: string;
      role?: 'Admin' | 'Member';
    };
    if (!email || !password || !name) return res.status(400).json({error: 'email, password, name required'});
    if (password.length < 8) return res.status(400).json({error: 'password must be at least 8 characters'});

    const existing = await prisma.user.findUnique({where: {email}});
    if (existing) return res.status(409).json({error: 'email already registered'});

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {email, passwordHash, name, role: role ?? 'Member'},
      select: {id: true, email: true, name: true, role: true, createdAt: true},
    });
    const token = signToken({id: user.id, email: user.email, role: user.role});
    res.status(201).json({user, token});
  } catch (err) {
    console.error(err);
    res.status(500).json({error: (err as Error).message});
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    const {email, password} = req.body as {email?: string; password?: string};
    if (!email || !password) return res.status(400).json({error: 'email and password required'});

    const user = await prisma.user.findUnique({where: {email}});
    if (!user) return res.status(401).json({error: 'invalid credentials'});

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({error: 'invalid credentials'});

    const token = signToken({id: user.id, email: user.email, role: user.role});
    res.json({
      user: {id: user.id, email: user.email, name: user.name, role: user.role},
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({error: (err as Error).message});
  }
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: {id: req.user!.id},
    select: {id: true, email: true, name: true, role: true, createdAt: true},
  });
  if (!user) return res.status(404).json({error: 'user not found'});
  res.json(user);
});
