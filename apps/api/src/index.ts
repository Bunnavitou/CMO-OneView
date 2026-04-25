import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import {requireAuth} from './lib/auth.js';
import {authRouter} from './routes/auth.js';
import {partnersRouter} from './routes/partners.js';
import {customersRouter} from './routes/customers.js';
import {tasksRouter} from './routes/tasks.js';
import {activitiesRouter} from './routes/activities.js';
import {expensesRouter} from './routes/expenses.js';
import {campaignsRouter} from './routes/campaigns.js';
import {budgetsRouter} from './routes/budgets.js';
import {dashboardRouter} from './routes/dashboard.js';
import {reportsRouter} from './routes/reports.js';

const app = express();
const port = Number(process.env.PORT ?? 4001);

app.use(cors());
app.use(express.json({limit: '1mb'}));

// Public
app.get('/health', (_req, res) => res.json({status: 'ok'}));
app.use('/api/auth', authRouter);

// Authenticated
app.use('/api/partners', requireAuth, partnersRouter);
app.use('/api/customers', requireAuth, customersRouter);
app.use('/api/tasks', requireAuth, tasksRouter);
app.use('/api/activities', requireAuth, activitiesRouter);
app.use('/api/expenses', requireAuth, expensesRouter);
app.use('/api/campaigns', requireAuth, campaignsRouter);
app.use('/api/budgets', requireAuth, budgetsRouter);
app.use('/api/dashboard', requireAuth, dashboardRouter);
app.use('/api/reports', requireAuth, reportsRouter);

app.listen(port, () => {
  console.log(`[api] listening on http://localhost:${port}`);
});
