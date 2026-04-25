import {prisma} from '../lib/prisma.js';
import {mountCrud} from '../lib/crud.js';

export const activitiesRouter = mountCrud(prisma.activity, {
  list: {orderBy: {date: 'desc'}, include: {partner: true, customer: true}},
  findOne: {include: {partner: true, customer: true}},
});
