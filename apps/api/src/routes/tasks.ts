import express from 'express';
import {prisma} from '../lib/prisma.js';
import {mountCrud} from '../lib/crud.js';

export const tasksRouter = express.Router();

tasksRouter.use(
  mountCrud(prisma.task, {
    list: {orderBy: {updatedAt: 'desc'}, include: {customer: true, _count: {select: {comments: true}}}},
    findOne: {include: {customer: true, comments: {orderBy: {createdAt: 'asc'}}}},
  }),
);

// Comments nested under a task
tasksRouter.get('/:id/comments', async (req, res) => {
  const comments = await prisma.comment.findMany({where: {taskId: req.params.id}, orderBy: {createdAt: 'asc'}});
  res.json(comments);
});

tasksRouter.post('/:id/comments', async (req, res) => {
  try {
    const comment = await prisma.comment.create({data: {...req.body, taskId: req.params.id}});
    res.status(201).json(comment);
  } catch (err) {
    res.status(400).json({error: (err as Error).message});
  }
});
