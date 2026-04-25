import express from 'express';
import {prisma} from '../lib/prisma.js';

export const dashboardRouter = express.Router();

dashboardRouter.get('/metrics', async (_req, res) => {
  const [budgets, campaigns, pendingTasks, totalTasks] = await Promise.all([
    prisma.budget.aggregate({_sum: {planned: true, actual: true}}),
    prisma.campaign.findMany(),
    prisma.task.count({where: {NOT: {status: 'Completed'}}}),
    prisma.task.count(),
  ]);

  const activeCampaigns = campaigns.filter((c) => c.status === 'Active').length;
  const averageRoi =
    campaigns.length > 0 ? campaigns.reduce((sum, c) => sum + (c.roi ?? 0), 0) / campaigns.length : 0;

  res.json({
    totalBudget: budgets._sum.planned ?? 0,
    totalSpent: budgets._sum.actual ?? 0,
    activeCampaigns,
    totalCampaigns: campaigns.length,
    pendingTasks,
    totalTasks,
    averageRoi: Number(averageRoi.toFixed(2)),
  });
});

dashboardRouter.get('/recent-activity', async (_req, res) => {
  const activities = await prisma.activity.findMany({
    orderBy: {date: 'desc'},
    take: 10,
    include: {partner: true, customer: true},
  });
  res.json(activities);
});
