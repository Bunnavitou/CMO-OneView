import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Activity, Partner, Expense, ExpenseCategory } from '../types';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Phone, 
  Building2, 
  Calendar, 
  Coffee, 
  Users, 
  MessageSquare,
  Clock,
  ArrowLeft,
  Plus,
  Mail,
  FileUp,
  Send,
  CheckCircle2,
  FileText,
  X,
  Edit2,
  UserCog,
  DollarSign,
  Utensils,
  Camera,
  Receipt,
  History
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export default function PartnerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const profilePicInputRef = useRef<HTMLInputElement>(null);
  
  type PartnerWithRelations = Partner & {activities?: Activity[]; expenses?: Expense[]};
  const {data: fetchedPartner, loading, error, reload} = useApi<PartnerWithRelations>(id ? `/api/partners/${id}` : null);
  const [partner, setPartner] = useState<Partner | undefined>(undefined);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddActivityDialogOpen, setIsAddActivityDialogOpen] = useState(false);
  const [isSubmitExpenseDialogOpen, setIsSubmitExpenseDialogOpen] = useState(false);
  const [isEditActivityDialogOpen, setIsEditActivityDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [editForm, setEditForm] = useState<Partial<Partner>>({});
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [activities, setActivities] = useState<Activity[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    if (!fetchedPartner) return;
    setPartner(fetchedPartner);
    setEditForm(fetchedPartner);
    setPreviewImage(fetchedPartner.avatar || null);
    setActivities(fetchedPartner.activities ?? []);
    setExpenses(fetchedPartner.expenses ?? []);
  }, [fetchedPartner]);
  
  const [newActivityType, setNewActivityType] = useState<Activity['type']>('Comment');
  const [newActivityNotes, setNewActivityNotes] = useState('');
  const [newActivityDate, setNewActivityDate] = useState(new Date().toISOString().split('T')[0]);
  const [newActivityStatus, setNewActivityStatus] = useState<Activity['status']>('Completed');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [newExpense, setNewExpense] = useState<Partial<Expense>>({
    title: '',
    amount: 0,
    category: 'Lunch',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  if (loading) {
    return <div className="p-6 text-muted-foreground">Loading partner…</div>;
  }
  if (error) {
    return <div className="p-6 text-red-600">Failed: {error}</div>;
  }
  if (!partner) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold">Partner not found</h2>
        <Button onClick={() => navigate('/partner-tasks')}>Back to List</Button>
      </div>
    );
  }

  const handleProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreviewImage(result);
        setEditForm({ ...editForm, avatar: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const sortedActivities = [...activities].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'Coffee Time': return <Coffee className="h-4 w-4" />;
      case 'Meeting': return <Users className="h-4 w-4" />;
      case 'Call': return <Phone className="h-4 w-4" />;
      case 'Dinner': return <Building2 className="h-4 w-4" />;
      case 'Task': return <CheckCircle2 className="h-4 w-4" />;
      case 'Comment': return <MessageSquare className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const handleAddActivity = async () => {
    if (!newActivityNotes.trim() || !partner) return;
    try {
      await api.post('/api/activities', {
        partnerId: partner.id,
        type: newActivityType,
        date: newActivityType === 'Meeting' ? newActivityDate : new Date().toISOString(),
        notes: newActivityNotes,
        status: newActivityType === 'Task' ? newActivityStatus : 'Completed',
        fileName: selectedFile?.name ?? null,
      });
      reload();
      setNewActivityNotes('');
      setSelectedFile(null);
      setNewActivityType('Comment');
      setIsAddActivityDialogOpen(false);
    } catch (err) {
      alert('Failed: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleUpdateActivity = async () => {
    if (!editingActivity || !editingActivity.notes.trim()) return;
    try {
      await api.patch(`/api/activities/${editingActivity.id}`, {
        type: editingActivity.type,
        notes: editingActivity.notes,
        status: editingActivity.status,
        date: editingActivity.date,
      });
      reload();
      setIsEditActivityDialogOpen(false);
      setEditingActivity(null);
    } catch (err) {
      alert('Failed: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleDeleteActivity = async (activityId: string) => {
    try {
      await api.delete(`/api/activities/${activityId}`);
      reload();
    } catch (err) {
      alert('Failed: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleUpdateActivityStatus = async (activityId: string, newStatus: Activity['status']) => {
    try {
      await api.patch(`/api/activities/${activityId}`, {status: newStatus});
      reload();
    } catch (err) {
      alert('Failed: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleEditPartner = async () => {
    if (!partner) return;
    try {
      await api.patch(`/api/partners/${partner.id}`, {
        name: editForm.name,
        email: editForm.email,
        company: editForm.company,
        position: editForm.position,
        telephone: editForm.telephone,
        telegram: editForm.telegram,
        role: editForm.role,
        avatar: editForm.avatar,
      });
      reload();
      setIsEditDialogOpen(false);
    } catch (err) {
      alert('Failed: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleSubmitExpense = async () => {
    if (!partner || !newExpense.title || !newExpense.amount) return;
    try {
      await api.post('/api/expenses', {
        title: newExpense.title,
        amount: newExpense.amount,
        category: newExpense.category || 'Other',
        date: newExpense.date || new Date().toISOString(),
        status: 'Pending',
        submittedBy: 'Current User',
        description: newExpense.description || null,
        partnerId: partner.id,
      });
      await api.post('/api/activities', {
        partnerId: partner.id,
        type: newExpense.category === 'Coffee Time' ? 'Coffee Time' :
              newExpense.category === 'Dinner' ? 'Dinner' : 'Meeting',
        date: newExpense.date || new Date().toISOString(),
        notes: `Expense Submitted: ${newExpense.title} ($${newExpense.amount}). ${newExpense.description ?? ''}`,
        status: 'Completed',
      });
      reload();
    } catch (err) {
      alert('Failed: ' + (err instanceof Error ? err.message : String(err)));
      return;
    }
    setIsSubmitExpenseDialogOpen(false);
    setNewExpense({
      title: '',
      amount: 0,
      category: 'Lunch',
      description: '',
      date: new Date().toISOString().split('T')[0],
    });
  };

  return (
    <div className="space-y-6 p-6 animate-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/partner-tasks')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Partner Profile</h1>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-6">
          <Card className="overflow-hidden">
            <div className="h-24 bg-blue-600" />
            <CardContent className="relative pt-0">
              <div className="flex flex-col items-center -mt-12 space-y-4">
                <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
                  <AvatarImage src={partner.avatar} />
                  <AvatarFallback className="text-3xl">{partner.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="text-center space-y-1">
                  <h2 className="text-2xl font-bold">{partner.name}</h2>
                  <p className="text-sm font-medium text-blue-600">{partner.position}</p>
                  <p className="text-muted-foreground flex items-center justify-center gap-2">
                    <Building2 className="h-4 w-4" /> {partner.company}
                  </p>
                  <Badge variant={partner.role === 'Leader' ? 'default' : 'secondary'} className="mt-2">
                    {partner.role}
                  </Badge>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Contact Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center">
                      <Phone className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">Phone</span>
                      <span>{partner.telephone}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center">
                      <MessageSquare className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">Telegram</span>
                      <span className="text-blue-600 font-medium">{partner.telegram}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center">
                      <Mail className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">Email</span>
                      <span>{partner.email}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Relationship Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted/30 p-3 rounded-lg text-center">
                    <p className="text-2xl font-bold text-blue-600">{activities.length}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Interactions</p>
                  </div>
                  <div className="bg-muted/30 p-3 rounded-lg text-center">
                    <p className="text-sm font-bold truncate">{activities[0]?.date || 'N/A'}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Last Contact</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mt-4">
                  <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
                  setIsEditDialogOpen(open);
                  if (open) {
                    setEditForm(partner);
                    setPreviewImage(partner.avatar || null);
                  }
                }}>
                  <DialogTrigger render={
                    <Button variant="outline" className="w-full">
                      <Edit2 className="h-4 w-4 mr-2" /> Edit Profile
                    </Button>
                  } />
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <UserCog className="h-5 w-5 text-blue-600" />
                        Edit Partner Profile
                      </DialogTitle>
                      <DialogDescription>
                        Update the contact information and details for this partner.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="flex flex-col items-center gap-4 mb-4">
                        <div className="relative group">
                          <Avatar className="h-24 w-24 border-2 border-muted">
                            <AvatarImage src={previewImage || ''} />
                            <AvatarFallback className="text-2xl">
                              <Camera className="h-8 w-8 text-muted-foreground" />
                            </AvatarFallback>
                          </Avatar>
                          <Button 
                            variant="secondary" 
                            size="icon" 
                            className="absolute bottom-0 right-0 h-8 w-8 rounded-full shadow-lg"
                            onClick={() => profilePicInputRef.current?.click()}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <input 
                          type="file" 
                          className="hidden" 
                          ref={profilePicInputRef} 
                          accept="image/*"
                          onChange={handleProfilePicChange}
                        />
                        <p className="text-[10px] text-muted-foreground">Click to change profile picture</p>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-name" className="text-right">Full Name</Label>
                        <Input 
                          id="edit-name" 
                          className="col-span-3" 
                          value={editForm.name}
                          onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-position" className="text-right">Position</Label>
                        <Input 
                          id="edit-position" 
                          className="col-span-3" 
                          value={editForm.position}
                          onChange={(e) => setEditForm({...editForm, position: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-company" className="text-right">Company</Label>
                        <Input 
                          id="edit-company" 
                          className="col-span-3" 
                          value={editForm.company}
                          onChange={(e) => setEditForm({...editForm, company: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-role" className="text-right">Role</Label>
                        <div className="col-span-3">
                          <Select 
                            value={editForm.role} 
                            onValueChange={(v) => setEditForm({...editForm, role: v as any})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Partner">Partner</SelectItem>
                              <SelectItem value="Leader">Leader</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-email" className="text-right">Email</Label>
                        <Input 
                          id="edit-email" 
                          className="col-span-3" 
                          value={editForm.email}
                          onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-phone" className="text-right">Phone</Label>
                        <Input 
                          id="edit-phone" 
                          className="col-span-3" 
                          value={editForm.telephone}
                          onChange={(e) => setEditForm({...editForm, telephone: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-telegram" className="text-right">Telegram</Label>
                        <Input 
                          id="edit-telegram" 
                          className="col-span-3" 
                          value={editForm.telegram}
                          onChange={(e) => setEditForm({...editForm, telegram: e.target.value})}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                      <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleEditPartner}>Save Changes</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="activity" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="activity" className="flex items-center gap-2">
                <History className="h-4 w-4" /> Activity
              </TabsTrigger>
              <TabsTrigger value="expenses" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" /> Expenses
              </TabsTrigger>
            </TabsList>

            <TabsContent value="activity">
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-blue-600" /> Activity Timeline
                      </h3>
                      <Button 
                        size="sm" 
                        className="bg-blue-600 hover:bg-blue-700 h-8"
                        onClick={() => setIsAddActivityDialogOpen(true)}
                      >
                        <Plus className="h-4 w-4 mr-1" /> Post Activity
                      </Button>
                    </div>
                    
                    <ScrollArea className="h-[600px] pr-4">
                      <div className="space-y-8 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-0.5 before:bg-muted">
                        {sortedActivities.map((activity) => (
                          <div key={activity.id} className="relative pl-12">
                            <div className="absolute left-0 top-0 rounded-full bg-background border-2 border-blue-600 p-1.5 z-10">
                              {getActivityIcon(activity.type)}
                            </div>
                            <div className="bg-muted/20 rounded-xl p-4 border border-muted/50 hover:border-blue-200 transition-colors">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold">{activity.type}</span>
                                  {activity.type === 'Task' ? (
                                    <Select 
                                      value={activity.status} 
                                      onValueChange={(v) => handleUpdateActivityStatus(activity.id, v as Activity['status'])}
                                    >
                                      <SelectTrigger className="h-6 text-[10px] w-fit min-w-[100px] border-none bg-muted/50 hover:bg-muted">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Todo">Todo</SelectItem>
                                        <SelectItem value="In Progress">In Progress</SelectItem>
                                        <SelectItem value="Completed">Completed</SelectItem>
                                        <SelectItem value="On Hold">On Hold</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  ) : (
                                    <Badge variant={
                                      activity.status === 'Completed' ? 'secondary' : 
                                      activity.status === 'In Progress' ? 'default' :
                                      activity.status === 'Todo' ? 'outline' : 'destructive'
                                    } className="text-[10px]">
                                      {activity.status}
                                    </Badge>
                                  )}
                                </div>
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" /> {activity.date}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground italic leading-relaxed whitespace-pre-wrap">
                                "{activity.notes}"
                              </p>
                              
                              {activity.fileName && (
                                <div className="mt-3 flex items-center gap-2 p-2 rounded-md bg-background border border-muted text-xs">
                                  <FileText className="h-3 w-3 text-blue-600" />
                                  <span className="font-medium truncate max-w-[200px]">{activity.fileName}</span>
                                  <Button variant="ghost" size="xs" className="ml-auto h-6 px-2 text-[10px]">View</Button>
                                </div>
                              )}

                              <div className="mt-4 flex gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="xs" 
                                  className="text-[10px]"
                                  onClick={() => {
                                    setEditingActivity(activity);
                                    setIsEditActivityDialogOpen(true);
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="xs" 
                                  className="text-[10px] text-red-600"
                                  onClick={() => handleDeleteActivity(activity.id)}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {sortedActivities.length === 0 && (
                          <div className="text-center py-20">
                            <div className="h-12 w-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                              <Calendar className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <p className="text-muted-foreground">No activities logged yet for this partner.</p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="expenses">
              <Card>
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <Receipt className="h-5 w-5 text-green-600" /> Expense History
                    </h3>
                    <Dialog open={isSubmitExpenseDialogOpen} onOpenChange={setIsSubmitExpenseDialogOpen}>
                      <DialogTrigger render={
                        <Button 
                          size="sm" 
                          className="bg-green-600 hover:bg-green-700 h-8"
                        >
                          <Plus className="h-4 w-4 mr-1" /> New Expense
                        </Button>
                      } />
                      <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <DollarSign className="h-5 w-5 text-green-600" />
                            Submit Expense Request
                          </DialogTitle>
                          <DialogDescription>
                            Create an expense request for a meeting with {partner.name}.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="exp-title" className="text-right">Title</Label>
                            <Input 
                              id="exp-title" 
                              className="col-span-3" 
                              placeholder="e.g. Dinner with Partner"
                              value={newExpense.title}
                              onChange={(e) => setNewExpense({...newExpense, title: e.target.value})}
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="exp-amount" className="text-right">Amount ($)</Label>
                            <Input 
                              id="exp-amount" 
                              type="number" 
                              className="col-span-3" 
                              placeholder="0.00"
                              value={newExpense.amount}
                              onChange={(e) => setNewExpense({...newExpense, amount: Number(e.target.value)})}
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="exp-category" className="text-right">Category</Label>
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
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="exp-date" className="text-right">Date</Label>
                            <Input 
                              id="exp-date" 
                              type="date" 
                              className="col-span-3" 
                              value={newExpense.date}
                              onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="exp-description" className="text-right">Description</Label>
                            <Textarea 
                              id="exp-description" 
                              className="col-span-3" 
                              placeholder="Purpose of the expense..."
                              value={newExpense.description}
                              onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right">Receipt</Label>
                            <div className="col-span-3 border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:bg-muted/50 transition-colors">
                              <FileUp className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">Click to upload receipt image</span>
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsSubmitExpenseDialogOpen(false)}>Cancel</Button>
                          <Button className="bg-green-600 hover:bg-green-700" onClick={handleSubmitExpense}>Submit Request</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-4">
                      {expenses.map((expense) => (
                        <div key={expense.id} className="bg-muted/20 rounded-xl p-4 border border-muted/50 hover:border-green-200 transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold">{expense.title}</span>
                                <Badge variant={
                                  expense.status === 'Approved' ? 'secondary' : 
                                  expense.status === 'Pending' ? 'default' : 'destructive'
                                } className="text-[10px]">
                                  {expense.status}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Utensils className="h-3 w-3" /> {expense.category}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" /> {expense.date}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-green-600">${expense.amount.toFixed(2)}</p>
                            </div>
                          </div>
                          {expense.description && (
                            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                              {expense.description}
                            </p>
                          )}
                          <div className="mt-3 flex items-center gap-2">
                            <Button variant="outline" size="xs" className="text-[10px] h-7">
                              <FileText className="h-3 w-3 mr-1" /> View Receipt
                            </Button>
                          </div>
                        </div>
                      ))}

                      {expenses.length === 0 && (
                        <div className="text-center py-20">
                          <div className="h-12 w-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                            <DollarSign className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <p className="text-muted-foreground">No expenses submitted yet.</p>
                          <Button 
                            variant="link" 
                            className="mt-2 text-green-600"
                            onClick={() => setIsSubmitExpenseDialogOpen(true)}
                          >
                            Submit your first expense
                          </Button>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Add Activity Dialog */}
      <Dialog open={isAddActivityDialogOpen} onOpenChange={setIsAddActivityDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-blue-600" />
              Post Activity
            </DialogTitle>
            <DialogDescription>
              Log a new interaction, meeting, or task for this partner.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex flex-wrap gap-3">
              <Select value={newActivityType} onValueChange={(v) => setNewActivityType(v as Activity['type'])}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Activity Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Comment">Comment</SelectItem>
                  <SelectItem value="Meeting">Meeting</SelectItem>
                  <SelectItem value="Task">Task</SelectItem>
                  <SelectItem value="Call">Call</SelectItem>
                  <SelectItem value="Coffee Time">Coffee Time</SelectItem>
                  <SelectItem value="Dinner">Dinner</SelectItem>
                </SelectContent>
              </Select>

              {newActivityType === 'Meeting' && (
                <div className="w-full space-y-2">
                  <Label>Meeting Date</Label>
                  <Input 
                    type="date" 
                    value={newActivityDate}
                    onChange={(e) => setNewActivityDate(e.target.value)}
                  />
                </div>
              )}

              {newActivityType === 'Task' && (
                <div className="w-full space-y-2">
                  <Label>Task Status</Label>
                  <Select value={newActivityStatus} onValueChange={(v) => setNewActivityStatus(v as Activity['status'])}>
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Todo">Todo</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                      <SelectItem value="On Hold">On Hold</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea 
                placeholder="Enter details..."
                className="min-h-[120px]"
                value={newActivityNotes}
                onChange={(e) => setNewActivityNotes(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <input 
                type="file" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileChange}
              />
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => fileInputRef.current?.click()}
              >
                <FileUp className="h-4 w-4 mr-2" />
                {selectedFile ? 'Change File' : 'Attach File'}
              </Button>
              {selectedFile && (
                <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs">
                  <FileText className="h-3 w-3" />
                  <span className="max-w-[150px] truncate">{selectedFile.name}</span>
                  <X 
                    className="h-3 w-3 cursor-pointer hover:text-blue-900" 
                    onClick={() => setSelectedFile(null)}
                  />
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddActivityDialogOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddActivity}>
              <Send className="h-4 w-4 mr-2" />
              Post Activity
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Activity Dialog */}
      <Dialog open={isEditActivityDialogOpen} onOpenChange={setIsEditActivityDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit2 className="h-5 w-5 text-blue-600" />
              Edit Activity
            </DialogTitle>
          </DialogHeader>
          {editingActivity && (
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Activity Type</Label>
                <Select 
                  value={editingActivity.type} 
                  onValueChange={(v) => setEditingActivity({...editingActivity, type: v as any})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Comment">Comment</SelectItem>
                    <SelectItem value="Meeting">Meeting</SelectItem>
                    <SelectItem value="Task">Task</SelectItem>
                    <SelectItem value="Call">Call</SelectItem>
                    <SelectItem value="Coffee Time">Coffee Time</SelectItem>
                    <SelectItem value="Dinner">Dinner</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Date</Label>
                <Input 
                  type="date" 
                  value={editingActivity.date}
                  onChange={(e) => setEditingActivity({...editingActivity, date: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea 
                  className="min-h-[120px]"
                  value={editingActivity.notes}
                  onChange={(e) => setEditingActivity({...editingActivity, notes: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select 
                  value={editingActivity.status} 
                  onValueChange={(v) => setEditingActivity({...editingActivity, status: v as any})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todo">Todo</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                    <SelectItem value="Planned">Planned</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditActivityDialogOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleUpdateActivity}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
