import express from 'express';
import {prisma} from '../lib/prisma.js';
import {mountCrud} from '../lib/crud.js';

export const expensesRouter = express.Router();

expensesRouter.use(
  mountCrud(prisma.expense, {
    list: {orderBy: {date: 'desc'}, include: {partner: true, customer: true}},
    findOne: {include: {partner: true, customer: true}},
  }),
);

// Approve / reject shortcut
expensesRouter.post('/:id/status', async (req, res) => {
  try {
    const {status} = req.body as {status: 'Pending' | 'Approved' | 'Rejected'};
    const row = await prisma.expense.update({where: {id: req.params.id}, data: {status}});
    res.json(row);
  } catch (err) {
    res.status(400).json({error: (err as Error).message});
  }
});
