import {prisma} from '../lib/prisma.js';
import {mountCrud} from '../lib/crud.js';

export const campaignsRouter = mountCrud(prisma.campaign, {
  list: {orderBy: {createdAt: 'desc'}},
});
