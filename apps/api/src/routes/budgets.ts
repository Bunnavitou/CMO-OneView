import {prisma} from '../lib/prisma.js';
import {mountCrud} from '../lib/crud.js';

export const budgetsRouter = mountCrud(prisma.budget, {
  list: {orderBy: {period: 'desc'}},
});
