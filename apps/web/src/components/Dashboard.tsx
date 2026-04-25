import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, Users, Target, DollarSign, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useApi } from '../lib/useApi';
import type { Task, Budget } from '../types';

type DashboardMetrics = {
  totalBudget: string | number;
  totalSpent: string | number;
  activeCampaigns: number;
  totalCampaigns: number;
  pendingTasks: number;
  totalTasks: number;
  averageRoi: number;
};

const chartFallback = [
  { name: 'Jan', value: 4000 },
  { name: 'Feb', value: 3000 },
  { name: 'Mar', value: 2000 },
  { name: 'Apr', value: 2780 },
  { name: 'May', value: 1890 },
  { name: 'Jun', value: 2390 },
];

const asNumber = (v: string | number | undefined): number => (v === undefined ? 0 : typeof v === 'string' ? Number(v) : v);

export default function Dashboard() {
  const navigate = useNavigate();
  const metrics = useApi<DashboardMetrics>('/api/dashboard/metrics');
  const budgets = useApi<Budget[]>('/api/budgets');
  const tasks = useApi<Task[]>('/api/tasks');

  const totalBudget = asNumber(metrics.data?.totalBudget);
  const totalSpent = asNumber(metrics.data?.totalSpent);
  const activeCampaigns = metrics.data?.activeCampaigns ?? 0;
  const pendingTasks = metrics.data?.pendingTasks ?? 0;
  const avgRoi = metrics.data?.averageRoi ?? 0;

  if (metrics.loading || budgets.loading || tasks.loading) {
    return <div className="p-6 text-muted-foreground">Loading dashboard…</div>;
  }
  if (metrics.error) {
    return <div className="p-6 text-red-600">Failed to load dashboard: {metrics.error}</div>;
  }

  return (
    <div className="space-y-6 p-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">CMO Dashboard</h1>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-3 py-1">Q2 2026</Badge>
          <Badge variant="secondary" className="px-3 py-1">Live Updates</Badge>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalBudget.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Spent: ${totalSpent.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCampaigns}</div>
            <p className="text-xs text-muted-foreground">{metrics.data?.totalCampaigns ?? 0} total</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Tasks</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingTasks}</div>
            <p className="text-xs text-muted-foreground">{metrics.data?.totalTasks ?? 0} total</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. ROI</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgRoi.toFixed(1)}x</div>
            <p className="text-xs text-muted-foreground">across all campaigns</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Marketing Performance</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartFallback}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Budget Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(budgets.data ?? []).map((budget) => {
                const planned = asNumber(budget.planned as unknown as number | string);
                const actual = asNumber(budget.actual as unknown as number | string);
                return (
                  <div key={budget.id} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{budget.category}</span>
                      <span className="text-muted-foreground">
                        ${actual.toLocaleString()} / ${planned.toLocaleString()}
                      </span>
                    </div>
                    <Progress value={planned > 0 ? (actual / planned) * 100 : 0} className="h-2" />
                  </div>
                );
              })}
              {budgets.data && budgets.data.length === 0 && (
                <p className="text-sm text-muted-foreground">No budgets yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Recent Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(tasks.data ?? []).slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0 cursor-pointer hover:bg-muted/30 p-2 rounded-md transition-colors"
                  onClick={() => navigate(`/task-detail/${task.id}`)}
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {task.assignee ?? 'Unassigned'}
                      {task.dueDate ? ` • Due ${new Date(task.dueDate).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={task.priority === 'Urgent' ? 'destructive' : 'outline'}>
                      {task.priority}
                    </Badge>
                    <Badge variant="secondary">{task.status}</Badge>
                  </div>
                </div>
              ))}
              {tasks.data && tasks.data.length === 0 && (
                <p className="text-sm text-muted-foreground">No tasks yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Milestones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-1 rounded-full bg-blue-100 p-1">
                  <Clock className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">Q3 Planning Review</p>
                  <p className="text-xs text-muted-foreground">Tomorrow at 10:00 AM</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-1 rounded-full bg-green-100 p-1">
                  <Target className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">Influencer Summit</p>
                  <p className="text-xs text-muted-foreground">Friday, April 10</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-1 rounded-full bg-orange-100 p-1">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">Budget Finalization</p>
                  <p className="text-xs text-muted-foreground">Next Monday</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
