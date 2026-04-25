import {prisma} from '../lib/prisma.js';
import {mountCrud} from '../lib/crud.js';

export const customersRouter = mountCrud(prisma.customer, {
  list: {orderBy: {createdAt: 'desc'}, include: {_count: {select: {tasks: true, activities: true}}}},
  findOne: {
    include: {
      tasks: {orderBy: {updatedAt: 'desc'}},
      taskGroups: {include: {tasks: true}},
      documentGroups: {include: {documents: true}},
      activities: {orderBy: {date: 'desc'}},
      staff: {include: {partner: true}},
    },
  },
});
