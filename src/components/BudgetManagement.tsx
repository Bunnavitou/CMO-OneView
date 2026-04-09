import { useState } from 'react';
import { MOCK_BUDGETS, MOCK_EXPENSES, MOCK_CUSTOMERS, MOCK_PARTNERS } from '../constants';
import { Expense, ExpenseCategory, ExpenseStatus } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Download, 
  PieChart, 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Eye, 
  Upload,
  User,
  Building2,
  Coffee,
  Utensils,
  MapPin
} from 'lucide-react';
import { ResponsiveContainer, PieChart as RePieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function BudgetManagement() {
  const [expenses, setExpenses] = useState<Expense[]>(MOCK_EXPENSES);
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false);
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);
  
  const [newExpense, setNewExpense] = useState<Partial<Expense>>({
    title: '',
    amount: 0,
    category: 'Lunch',
    description: '',
    date: new Date().toISOString().split('T')[0],
    submittedBy: 'Current User'
  });

  const totalPlanned = MOCK_BUDGETS.reduce((acc, b) => acc + b.planned, 0);
  const totalActual = MOCK_BUDGETS.reduce((acc, b) => acc + b.actual, 0);
  const approvedExpensesTotal = expenses
    .filter(e => e.status === 'Approved')
    .reduce((acc, e) => acc + e.amount, 0);
    
  const totalSpent = totalActual + approvedExpensesTotal;
  const remaining = totalPlanned - totalSpent;
  const percentageSpent = (totalSpent / totalPlanned) * 100;

  const pieData = MOCK_BUDGETS.map(b => ({ name: b.category, value: b.planned }));

  const handleSubmitExpense = () => {
    if (!newExpense.title || !newExpense.amount) return;
    
    const expense: Expense = {
      id: `e-${Date.now()}`,
      title: newExpense.title,
      amount: Number(newExpense.amount),
      category: newExpense.category as ExpenseCategory,
      date: newExpense.date || new Date().toISOString().split('T')[0],
      status: 'Pending',
      submittedBy: 'Current User',
      description: newExpense.description || '',
      customerId: newExpense.customerId,
      partnerId: newExpense.partnerId,
      receiptUrl: 'https://picsum.photos/seed/receipt/400/600' // Mocked receipt
    };

    setExpenses([expense, ...expenses]);
    setIsSubmitDialogOpen(false);
    setNewExpense({
      title: '',
      amount: 0,
      category: 'Lunch',
      description: '',
      date: new Date().toISOString().split('T')[0],
      submittedBy: 'Current User'
    });
  };

  const handleApprove = (id: string) => {
    setExpenses(expenses.map(e => e.id === id ? { ...e, status: 'Approved' } : e));
  };

  const handleReject = (id: string) => {
    setExpenses(expenses.map(e => e.id === id ? { ...e, status: 'Rejected' } : e));
  };

  const getCategoryIcon = (category: ExpenseCategory) => {
    switch (category) {
      case 'Dinner': return <Utensils className="h-4 w-4" />;
      case 'Lunch': return <Utensils className="h-4 w-4" />;
      case 'Coffee Time': return <Coffee className="h-4 w-4" />;
      case 'Travel': return <MapPin className="h-4 w-4" />;
      default: return <DollarSign className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6 p-6 animate-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Expense & Budget</h1>
          <p className="text-muted-foreground">Monitor marketing spend, submit expense requests, and manage approvals.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button>
          <Dialog open={isSubmitDialogOpen} onOpenChange={setIsSubmitDialogOpen}>
            <DialogTrigger render={
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" /> Submit Expense
              </Button>
            } />
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Submit Expense Request</DialogTitle>
                <DialogDescription>
                  Fill in the details for your expense reimbursement. Attach a receipt if available.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="title" className="text-right">Title</Label>
                  <Input 
                    id="title" 
                    className="col-span-3" 
                    placeholder="e.g. Lunch with Client"
                    value={newExpense.title}
                    onChange={(e) => setNewExpense({...newExpense, title: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount" className="text-right">Amount ($)</Label>
                  <Input 
                    id="amount" 
                    type="number" 
                    className="col-span-3" 
                    placeholder="0.00"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({...newExpense, amount: Number(e.target.value)})}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="category" className="text-right">Category</Label>
                  <Select 
                    value={newExpense.category} 
                    onValueChange={(value) => setNewExpense({...newExpense, category: value as ExpenseCategory})}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Lunch">Lunch</SelectItem>
                      <SelectItem value="Dinner">Dinner</SelectItem>
                      <SelectItem value="Coffee Time">Coffee Time</SelectItem>
                      <SelectItem value="Travel">Travel</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="date" className="text-right">Date</Label>
                  <Input 
                    id="date" 
                    type="date" 
                    className="col-span-3" 
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="customer" className="text-right">Customer</Label>
                  <Select 
                    value={newExpense.customerId} 
                    onValueChange={(value) => setNewExpense({...newExpense, customerId: value})}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Optional: Link to customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {MOCK_CUSTOMERS.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">Description</Label>
                  <Textarea 
                    id="description" 
                    className="col-span-3" 
                    placeholder="Purpose of the expense..."
                    value={newExpense.description}
                    onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Receipt</Label>
                  <div className="col-span-3 border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:bg-muted/50 transition-colors">
                    <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Click to upload receipt image</span>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsSubmitDialogOpen(false)}>Cancel</Button>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSubmitExpense}>Submit Request</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-blue-50 border-blue-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Total Planned</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">${totalPlanned.toLocaleString()}</div>
            <p className="text-xs text-blue-700 mt-1 flex items-center">
              <TrendingUp className="h-3 w-3 mr-1" /> +5% from Q1
            </p>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-900">Total Spent</CardTitle>
            <TrendingDown className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">${totalSpent.toLocaleString()}</div>
            <p className="text-xs text-green-700 mt-1">{percentageSpent.toFixed(1)}% of total budget</p>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-900">Remaining</CardTitle>
            <PieChart className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">${remaining.toLocaleString()}</div>
            <p className="text-xs text-purple-700 mt-1">Available for allocation</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="overview" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Budget Overview
          </TabsTrigger>
          <TabsTrigger value="expenses" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
            Expense Requests
            {expenses.filter(e => e.status === 'Pending').length > 0 && (
              <Badge className="ml-2 bg-blue-600 h-5 w-5 p-0 flex items-center justify-center rounded-full">
                {expenses.filter(e => e.status === 'Pending').length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" /> Budget Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Planned</TableHead>
                      <TableHead>Actual</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MOCK_BUDGETS.map((budget) => {
                      const progress = (budget.actual / budget.planned) * 100;
                      return (
                        <TableRow key={budget.id}>
                          <TableCell className="font-medium">{budget.category}</TableCell>
                          <TableCell>${budget.planned.toLocaleString()}</TableCell>
                          <TableCell>${budget.actual.toLocaleString()}</TableCell>
                          <TableCell className="w-[150px]">
                            <div className="space-y-1">
                              <Progress value={progress} className="h-1.5" />
                              <span className="text-[10px] text-muted-foreground">{progress.toFixed(0)}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={progress > 90 ? 'destructive' : progress > 70 ? 'secondary' : 'outline'}>
                              {progress > 90 ? 'Critical' : progress > 70 ? 'Warning' : 'Healthy'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Allocation Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36}/>
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Expense Requests & Invoices</CardTitle>
              <CardDescription>Review and approve expense claims submitted by staff.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Expense Details</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Submitted By</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{expense.title}</span>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>{expense.date}</span>
                            {expense.customerId && (
                              <>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <Building2 className="h-3 w-3" />
                                  <span>{MOCK_CUSTOMERS.find(c => c.id === expense.customerId)?.name}</span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 bg-muted rounded-md">
                            {getCategoryIcon(expense.category)}
                          </div>
                          <span className="text-sm">{expense.category}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold">${expense.amount.toFixed(2)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="h-3 w-3 text-blue-600" />
                          </div>
                          <span className="text-sm">{expense.submittedBy}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            expense.status === 'Approved' ? 'default' : 
                            expense.status === 'Rejected' ? 'destructive' : 'secondary'
                          }
                          className={expense.status === 'Approved' ? 'bg-green-500 hover:bg-green-600' : ''}
                        >
                          {expense.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {expense.receiptUrl && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-blue-600"
                              onClick={() => {
                                setSelectedReceipt(expense.receiptUrl!);
                                setIsReceiptDialogOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          )}
                          {expense.status === 'Pending' && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                                onClick={() => handleApprove(expense.id)}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleReject(expense.id)}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {expenses.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        No expense requests found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Receipt View Dialog */}
      <Dialog open={isReceiptDialogOpen} onOpenChange={setIsReceiptDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Expense Receipt</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-4 bg-muted/20 rounded-lg">
            {selectedReceipt ? (
              <img 
                src={selectedReceipt} 
                alt="Expense Receipt" 
                className="max-w-full max-h-[60vh] rounded-md shadow-lg"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-20" />
                <p className="text-muted-foreground">No receipt image available</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsReceiptDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
