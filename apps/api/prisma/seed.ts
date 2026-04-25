import {PrismaClient} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Admin user (dev credentials — change in production)
  const adminEmail = 'admin@cmo.local';
  const adminPassword = 'admin123!';
  await prisma.user.upsert({
    where: {email: adminEmail},
    create: {
      email: adminEmail,
      name: 'Admin',
      role: 'Admin',
      passwordHash: await bcrypt.hash(adminPassword, 10),
    },
    update: {},
  });
  console.log(`Admin user ready: ${adminEmail} / ${adminPassword}`);

  // Partners
  const [alex, sarah] = await Promise.all([
    prisma.partner.upsert({
      where: {email: 'alex@partners.com'},
      create: {
        name: 'Alex Rivera',
        email: 'alex@partners.com',
        company: 'Rivera Media',
        position: 'Head of Growth',
        role: 'Partner',
      },
      update: {},
    }),
    prisma.partner.upsert({
      where: {email: 'sarah@partners.com'},
      create: {
        name: 'Sarah Chen',
        email: 'sarah@partners.com',
        company: 'Chen Consulting',
        position: 'Strategy Lead',
        role: 'Leader',
      },
      update: {},
    }),
  ]);

  // Customers
  const acme = await prisma.customer.create({
    data: {
      name: 'Acme Corp',
      industry: 'SaaS',
      email: 'ops@acme.example',
      telephone: '+1-555-0100',
    },
  });

  // Tasks
  await prisma.task.createMany({
    data: [
      {
        title: 'Launch Spring Campaign',
        description: 'Kick off seasonal promo across paid social.',
        status: 'InProgress',
        priority: 'High',
        category: 'Campaign',
        progress: 60,
        customerId: acme.id,
      },
      {
        title: 'Partner onboarding call',
        description: 'Intro call with Rivera Media.',
        status: 'Todo',
        priority: 'Medium',
        category: 'Partner',
        progress: 0,
      },
      {
        title: 'Q2 budget review',
        status: 'Completed',
        priority: 'Medium',
        category: 'Product',
        progress: 100,
      },
    ],
  });

  // Activities
  await prisma.activity.createMany({
    data: [
      {
        type: 'Meeting',
        status: 'Completed',
        notes: 'Quarterly review with Rivera Media.',
        partnerId: alex.id,
      },
      {
        type: 'Call',
        status: 'Planned',
        notes: 'Strategy call with Chen Consulting.',
        partnerId: sarah.id,
      },
    ],
  });

  // Budgets
  await prisma.budget.createMany({
    data: [
      {category: 'Paid Social', planned: 42000, actual: 28400, period: '2026-Q2'},
      {category: 'Content', planned: 18000, actual: 12500, period: '2026-Q2'},
      {category: 'Events', planned: 25000, actual: 8000, period: '2026-Q2'},
    ],
  });

  // Campaigns
  await prisma.campaign.createMany({
    data: [
      {name: 'Spring Launch', status: 'Active', budget: 50000, spent: 32000, roi: 2.1},
      {name: 'Summer Kickoff', status: 'Planned', budget: 40000, spent: 0, roi: 0},
    ],
  });

  // Expenses
  await prisma.expense.createMany({
    data: [
      {
        title: 'Client dinner — Acme',
        amount: 240.5,
        category: 'Dinner',
        status: 'Approved',
        submittedBy: 'Alex Rivera',
        partnerId: alex.id,
        customerId: acme.id,
      },
      {
        title: 'Coffee meeting',
        amount: 18.75,
        category: 'CoffeeTime',
        status: 'Pending',
        submittedBy: 'Sarah Chen',
        partnerId: sarah.id,
      },
    ],
  });

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
