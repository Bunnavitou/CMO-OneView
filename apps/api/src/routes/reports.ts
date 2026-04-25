import express from 'express';
import {prisma} from '../lib/prisma.js';

export const reportsRouter = express.Router();

// Budget allocation: planned vs actual by category
reportsRouter.get('/budget-allocation', async (_req, res) => {
  const rows = await prisma.budget.groupBy({
    by: ['category'],
    _sum: {planned: true, actual: true},
  });
  res.json(
    rows.map((r) => ({
      category: r.category,
      planned: r._sum.planned ?? 0,
      actual: r._sum.actual ?? 0,
    })),
  );
});

// Expense summary: totals per category and per status
reportsRouter.get('/expenses-summary', async (_req, res) => {
  const [byCategory, byStatus] = await Promise.all([
    prisma.expense.groupBy({by: ['category'], _sum: {amount: true}, _count: true}),
    prisma.expense.groupBy({by: ['status'], _sum: {amount: true}, _count: true}),
  ]);
  res.json({
    byCategory: byCategory.map((r) => ({category: r.category, total: r._sum.amount ?? 0, count: r._count})),
    byStatus: byStatus.map((r) => ({status: r.status, total: r._sum.amount ?? 0, count: r._count})),
  });
});

// Task throughput: counts by status + by priority
reportsRouter.get('/task-breakdown', async (_req, res) => {
  const [byStatus, byPriority, byCategory] = await Promise.all([
    prisma.task.groupBy({by: ['status'], _count: true}),
    prisma.task.groupBy({by: ['priority'], _count: true}),
    prisma.task.groupBy({by: ['category'], _count: true}),
  ]);
  res.json({
    byStatus: byStatus.map((r) => ({status: r.status, count: r._count})),
    byPriority: byPriority.map((r) => ({priority: r.priority, count: r._count})),
    byCategory: byCategory.map((r) => ({category: r.category, count: r._count})),
  });
});
