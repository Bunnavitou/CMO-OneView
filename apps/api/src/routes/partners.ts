import {prisma} from '../lib/prisma.js';
import {mountCrud} from '../lib/crud.js';

export const partnersRouter = mountCrud(prisma.partner, {
  list: {orderBy: {createdAt: 'desc'}, include: {_count: {select: {activities: true, expenses: true}}}},
  findOne: {include: {activities: {orderBy: {date: 'desc'}}, expenses: {orderBy: {date: 'desc'}}}},
});
