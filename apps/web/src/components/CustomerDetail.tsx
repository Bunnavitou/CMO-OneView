import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Customer, TaskGroup, Task, Activity, Document, DocumentGroup, Partner, TaskStatus, TaskPriority } from '../types';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Phone, 
  Building2, 
  Mail, 
  ArrowLeft,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  Briefcase,
  Users,
  LayoutGrid,
  ChevronRight,
  MessageSquare,
  FileText,
  Info,
  ListTodo,
  FileUp,
  Download,
  Calendar,
  FileCode,
  FolderPlus,
  Edit,
  Upload,
  Trash2,
  MoreVertical,
  Settings2,
  Pin,
  PinOff,
  MoreHorizontal,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  type CustomerFull = Customer & {staff?: Array<{partner: Partner}>};
  const {data: fetchedCustomer, loading, error} = useApi<CustomerFull>(id ? `/api/customers/${id}` : null);
  const {data: partnersList} = useApi<Partner[]>('/api/partners');
  const [customer, setCustomer] = useState<Customer | undefined>(undefined);

  useEffect(() => {
    if (!fetchedCustomer) return;
    // Normalize shape — backend returns `staff: [{partner: {...}}, ...]`, UI expects Partner[].
    const normalized: Customer = {
      ...fetchedCustomer,
      staff: (fetchedCustomer.staff ?? []).map((s) => ('partner' in s ? (s.partner as Partner) : (s as unknown as Partner))),
    };
    setCustomer(normalized);
  }, [fetchedCustomer]);
  const [isAddGroupOpen, setIsAddGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [taskSearchTerm, setTaskSearchTerm] = useState('');

  // Task Group Edit/Delete State
  const [isEditTaskGroupOpen, setIsEditTaskGroupOpen] = useState(false);
  const [editingTaskGroup, setEditingTaskGroup] = useState<TaskGroup | null>(null);

  // Task Add/Edit State
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [addingToTaskGroupId, setAddingToTaskGroupId] = useState<string | null>(null);
  const [newTaskForm, setNewTaskForm] = useState<Partial<Task>>({
    title: '',
    description: '',
    status: 'Todo',
    priority: 'Medium',
    assignee: '',
    dueDate: new Date().toISOString().split('T')[0]
  });

  const [isAddDocGroupOpen, setIsAddDocGroupOpen] = useState(false);
  const [newDocGroupName, setNewDocGroupName] = useState('');
  const [docSearchTerm, setDocSearchTerm] = useState('');

  // Edit/Delete Doc Group State
  const [isEditDocGroupOpen, setIsEditDocGroupOpen] = useState(false);
  const [editingDocGroup, setEditingDocGroup] = useState<DocumentGroup | null>(null);

  // Upload/Edit Doc State
  const [isUploadDocOpen, setIsUploadDocOpen] = useState(false);
  const [uploadingToGroupId, setUploadingToGroupId] = useState<string | null>(null);
  const [isEditDocOpen, setIsEditDocOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);
  const [editingDocGroupId, setEditingDocGroupId] = useState<string | null>(null);
  const [newDocForm, setNewDocForm] = useState<Partial<Document>>({
    name: '',
    type: 'Other'
  });
  
  // Add Staff State
  const [isAddStaffDialogOpen, setIsAddStaffDialogOpen] = useState(false);
  const [addStaffMode, setAddStaffMode] = useState<'select' | 'new'>('select');
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>('');
  const [newStaffForm, setNewStaffForm] = useState<Partial<Partner>>({
    name: '',
    position: '',
    email: '',
    telephone: '',
    telegram: '',
    role: 'Partner',
  });
  const [staffPreviewImage, setStaffPreviewImage] = useState<string | null>(null);
  
  // Edit Customer State
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Customer>>({});
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    if (customer) {
      setEditForm({
        name: customer.name,
        industry: customer.industry,
        email: customer.email,
        telephone: customer.telephone,
        telegram: customer.telegram,
      });
      setPreviewImage(customer.logo || null);
    }
  }, [customer]);

  if (loading) return <div className="p-6 text-muted-foreground">Loading customer…</div>;
  if (error) return <div className="p-6 text-red-600">Failed: {error}</div>;
  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold">Customer not found</h2>
        <Button onClick={() => navigate('/customer-tasks')}>Back to List</Button>
      </div>
    );
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditCustomer = () => {
    setCustomer({
      ...customer,
      ...editForm,
      logo: previewImage || customer.logo
    } as Customer);
    setIsEditDialogOpen(false);
  };

  const handleAddGroup = () => {
    if (!newGroupName.trim()) return;
    
    const newGroup: TaskGroup = {
      id: `tg-${Date.now()}`,
      name: newGroupName,
      tasks: []
    };

    setCustomer({
      ...customer,
      taskGroups: [...customer.taskGroups, newGroup]
    });
    setNewGroupName('');
    setIsAddGroupOpen(false);
  };

  const handleEditTaskGroup = () => {
    if (!editingTaskGroup || !editingTaskGroup.name.trim()) return;
    setCustomer({
      ...customer,
      taskGroups: customer.taskGroups.map(g => g.id === editingTaskGroup.id ? editingTaskGroup : g)
    });
    setIsEditTaskGroupOpen(false);
    setEditingTaskGroup(null);
  };

  const handleDeleteTaskGroup = (groupId: string) => {
    setCustomer({
      ...customer,
      taskGroups: customer.taskGroups.filter(g => g.id !== groupId)
    });
  };

  const handleTogglePinTaskGroup = (groupId: string) => {
    setCustomer({
      ...customer,
      taskGroups: customer.taskGroups.map(g => 
        g.id === groupId ? { ...g, isPinned: !g.isPinned } : g
      )
    });
  };

  const handleAddTask = () => {
    if (!addingToTaskGroupId || !newTaskForm.title) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTaskForm.title,
      description: newTaskForm.description || '',
      status: newTaskForm.status as TaskStatus || 'Todo',
      priority: newTaskForm.priority as TaskPriority || 'Medium',
      dueDate: newTaskForm.dueDate || new Date().toISOString().split('T')[0],
      assignee: newTaskForm.assignee || 'Unassigned',
      category: 'Customer',
      customerId: customer.id,
      progress: 0,
      comments: []
    };

    setCustomer({
      ...customer,
      taskGroups: customer.taskGroups.map(g => 
        g.id === addingToTaskGroupId ? { ...g, tasks: [...g.tasks, newTask] } : g
      )
    });

    setIsAddTaskOpen(false);
    setNewTaskForm({ title: '', description: '', status: 'Todo', priority: 'Medium', assignee: '', dueDate: new Date().toISOString().split('T')[0] });
    setAddingToTaskGroupId(null);
  };

  const handleDeleteTask = (groupId: string, taskId: string) => {
    setCustomer({
      ...customer,
      taskGroups: customer.taskGroups.map(g => 
        g.id === groupId ? { ...g, tasks: g.tasks.filter(t => t.id !== taskId) } : g
      )
    });
  };

  const handleAddDocGroup = () => {
    if (!newDocGroupName.trim()) return;
    
    const newGroup: DocumentGroup = {
      id: `dg-${Date.now()}`,
      name: newDocGroupName,
      documents: []
    };

    setCustomer({
      ...customer,
      documentGroups: [...customer.documentGroups, newGroup]
    });
    setNewDocGroupName('');
    setIsAddDocGroupOpen(false);
  };

  const handleEditDocGroup = () => {
    if (!editingDocGroup || !editingDocGroup.name.trim()) return;

    setCustomer({
      ...customer,
      documentGroups: customer.documentGroups.map(g => 
        g.id === editingDocGroup.id ? editingDocGroup : g
      )
    });
    setIsEditDocGroupOpen(false);
    setEditingDocGroup(null);
  };

  const handleDeleteDocGroup = (groupId: string) => {
    setCustomer({
      ...customer,
      documentGroups: customer.documentGroups.filter(g => g.id !== groupId)
    });
  };

  const handleUploadDoc = () => {
    if (!uploadingToGroupId || !newDocForm.name) return;

    const newDoc: Document = {
      id: `d-${Date.now()}`,
      name: newDocForm.name,
      type: newDocForm.type as 'Agreement' | 'Technical' | 'Other',
      date: new Date().toISOString().split('T')[0]
    };

    setCustomer({
      ...customer,
      documentGroups: customer.documentGroups.map(g => 
        g.id === uploadingToGroupId 
          ? { ...g, documents: [...g.documents, newDoc] }
          : g
      )
    });

    setIsUploadDocOpen(false);
    setNewDocForm({ name: '', type: 'Other' });
    setUploadingToGroupId(null);
  };

  const handleEditDoc = () => {
    if (!editingDoc || !editingDocGroupId || !editingDoc.name) return;

    setCustomer({
      ...customer,
      documentGroups: customer.documentGroups.map(g => 
        g.id === editingDocGroupId
          ? {
              ...g,
              documents: g.documents.map(d => d.id === editingDoc.id ? editingDoc : d)
            }
          : g
      )
    });

    setIsEditDocOpen(false);
    setEditingDoc(null);
    setEditingDocGroupId(null);
  };

  const handleDeleteDoc = (groupId: string, docId: string) => {
    setCustomer({
      ...customer,
      documentGroups: customer.documentGroups.map(g => 
        g.id === groupId
          ? { ...g, documents: g.documents.filter(d => d.id !== docId) }
          : g
      )
    });
  };

  const handleStaffImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStaffPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddStaff = () => {
    if (addStaffMode === 'select') {
      if (!selectedPartnerId) return;
      
      const partnerToSelect = (partnersList ?? []).find(p => p.id === selectedPartnerId);
      if (!partnerToSelect) return;

      // Avoid duplicates
      if (customer.staff.some(s => s.id === partnerToSelect.id)) {
        setIsAddStaffDialogOpen(false);
        return;
      }

      setCustomer({
        ...customer,
        staff: [...customer.staff, partnerToSelect],
      });
    } else {
      if (!newStaffForm.name || !newStaffForm.position) return;

      const staffToAdd: Partner = {
        id: `s-${Date.now()}`,
        name: newStaffForm.name || '',
        position: newStaffForm.position || '',
        email: newStaffForm.email || '',
        telephone: newStaffForm.telephone || '',
        telegram: newStaffForm.telegram || '',
        role: newStaffForm.role as 'Partner' | 'Leader' || 'Partner',
        company: customer.name,
        avatar: staffPreviewImage || `https://picsum.photos/seed/${Date.now()}/100`,
      };

      setCustomer({
        ...customer,
        staff: [...customer.staff, staffToAdd],
      });
    }
    
    setIsAddStaffDialogOpen(false);
    setNewStaffForm({
      name: '',
      position: '',
      email: '',
      telephone: '',
      telegram: '',
      role: 'Partner',
    });
    setStaffPreviewImage(null);
    setSelectedPartnerId('');
    setAddStaffMode('select');
  };

  return (
    <div className="space-y-6 p-6 animate-in slide-in-from-right-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/customer-tasks')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Customer Detail</h1>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-background p-6 rounded-xl border shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <Avatar className="h-24 w-24 border-4 border-background shadow-xl rounded-2xl shrink-0">
            <AvatarImage src={customer.logo} />
            <AvatarFallback className="text-3xl rounded-2xl">{customer.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">{customer.name}</h2>
            <div className="flex flex-wrap gap-4">
              <p className="text-sm font-medium text-blue-600 flex items-center gap-1.5">
                <Briefcase className="h-4 w-4" /> {customer.industry}
              </p>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Mail className="h-4 w-4" /> {customer.email}
              </p>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Phone className="h-4 w-4" /> {customer.telephone}
              </p>
            </div>
          </div>
        </div>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogTrigger render={
            <Button variant="outline" size="sm" className="gap-2">
              <Edit className="h-4 w-4" /> Edit Profile
            </Button>
          } />
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Customer Profile</DialogTitle>
              <DialogDescription>Update the company information and logo.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="flex flex-col items-center gap-4">
                <Avatar className="h-20 w-20 rounded-xl border-2 border-muted">
                  <AvatarImage src={previewImage || ''} />
                  <AvatarFallback className="rounded-xl">
                    <Building2 className="h-8 w-8 text-muted-foreground" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex items-center gap-2">
                  <Input
                    id="edit-logo"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                  <Label
                    htmlFor="edit-logo"
                    className="flex items-center gap-2 px-3 py-2 rounded-md border bg-muted/50 hover:bg-muted cursor-pointer transition-colors text-xs font-medium"
                  >
                    <Upload className="h-3 w-3" /> Change Logo
                  </Label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Company Name</Label>
                  <Input 
                    id="edit-name" 
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-industry">Industry</Label>
                  <Input 
                    id="edit-industry" 
                    value={editForm.industry}
                    onChange={(e) => setEditForm({...editForm, industry: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-email">Email Address</Label>
                  <Input 
                    id="edit-email" 
                    type="email" 
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-phone">Phone Number</Label>
                  <Input 
                    id="edit-phone" 
                    value={editForm.telephone}
                    onChange={(e) => setEditForm({...editForm, telephone: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-telegram">Telegram Username</Label>
                <Input 
                  id="edit-telegram" 
                  value={editForm.telegram}
                  onChange={(e) => setEditForm({...editForm, telegram: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleEditCustomer}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="information" className="space-y-6">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="information" className="gap-2">
            <Info className="h-4 w-4" /> Customer Information
          </TabsTrigger>
          <TabsTrigger value="documents" className="gap-2">
            <FileText className="h-4 w-4" /> Documents
          </TabsTrigger>
          <TabsTrigger value="tasks" className="gap-2">
            <ListTodo className="h-4 w-4" /> Tasks & Activities
          </TabsTrigger>
        </TabsList>

        <TabsContent value="information" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-blue-600" /> Company Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase">Industry</p>
                    <p className="font-medium">{customer.industry}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase">Telegram</p>
                    <p className="font-medium text-blue-600">{customer.telegram}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase">Email</p>
                    <p className="font-medium">{customer.email}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase">Phone</p>
                    <p className="font-medium">{customer.telephone}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" /> Key Staff / Partners
                </CardTitle>
                <Dialog open={isAddStaffDialogOpen} onOpenChange={setIsAddStaffDialogOpen}>
                  <DialogTrigger render={
                    <Button variant="outline" size="sm" className="h-8 text-xs">
                      <Plus className="h-3 w-3 mr-1" /> Add Staff
                    </Button>
                  } />
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle>Add Key Staff / Partner</DialogTitle>
                      <DialogDescription>Add a contact person for {customer.name}.</DialogDescription>
                    </DialogHeader>
                    
                    <Tabs value={addStaffMode} onValueChange={(v) => setAddStaffMode(v as 'select' | 'new')} className="w-full">
                      <TabsList className="grid w-full grid-cols-2 mb-4">
                        <TabsTrigger value="select">Select Existing</TabsTrigger>
                        <TabsTrigger value="new">Add New</TabsTrigger>
                      </TabsList>

                      <TabsContent value="select" className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="partner-select">Select from Partner Menu</Label>
                          <select 
                            id="partner-select"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={selectedPartnerId}
                            onChange={(e) => setSelectedPartnerId(e.target.value)}
                          >
                            <option value="">-- Choose a Partner --</option>
                            {(partnersList ?? []).map(p => (
                              <option key={p.id} value={p.id}>{p.name} ({p.company ?? ''})</option>
                            ))}
                          </select>
                          <p className="text-[10px] text-muted-foreground">
                            Choose an existing partner from the global directory to add them to this customer's staff.
                          </p>
                        </div>
                      </TabsContent>

                      <TabsContent value="new" className="space-y-6 py-4">
                        <div className="flex flex-col items-center gap-4">
                          <Avatar className="h-20 w-20 border-2 border-muted">
                            <AvatarImage src={staffPreviewImage || ''} />
                            <AvatarFallback>
                              <Users className="h-8 w-8 text-muted-foreground" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex items-center gap-2">
                            <Input
                              id="staff-avatar"
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleStaffImageChange}
                            />
                            <Label
                              htmlFor="staff-avatar"
                              className="flex items-center gap-2 px-3 py-2 rounded-md border bg-muted/50 hover:bg-muted cursor-pointer transition-colors text-xs font-medium"
                            >
                              <Upload className="h-3 w-3" /> Upload Avatar
                            </Label>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="staff-name">Full Name</Label>
                            <Input 
                              id="staff-name" 
                              placeholder="John Doe" 
                              value={newStaffForm.name}
                              onChange={(e) => setNewStaffForm({...newStaffForm, name: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="staff-position">Position</Label>
                            <Input 
                              id="staff-position" 
                              placeholder="Project Manager" 
                              value={newStaffForm.position}
                              onChange={(e) => setNewStaffForm({...newStaffForm, position: e.target.value})}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="staff-email">Email</Label>
                            <Input 
                              id="staff-email" 
                              type="email" 
                              placeholder="john@example.com" 
                              value={newStaffForm.email}
                              onChange={(e) => setNewStaffForm({...newStaffForm, email: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="staff-phone">Phone</Label>
                            <Input 
                              id="staff-phone" 
                              placeholder="+1 (555) 000-0000" 
                              value={newStaffForm.telephone}
                              onChange={(e) => setNewStaffForm({...newStaffForm, telephone: e.target.value})}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="staff-telegram">Telegram</Label>
                            <Input 
                              id="staff-telegram" 
                              placeholder="@johndoe" 
                              value={newStaffForm.telegram}
                              onChange={(e) => setNewStaffForm({...newStaffForm, telegram: e.target.value})}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="staff-role">Role</Label>
                            <select 
                              id="staff-role"
                              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              value={newStaffForm.role}
                              onChange={(e) => setNewStaffForm({...newStaffForm, role: e.target.value as 'Partner' | 'Leader'})}
                            >
                              <option value="Partner">Partner</option>
                              <option value="Leader">Leader</option>
                            </select>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>

                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddStaffDialogOpen(false)}>Cancel</Button>
                      <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddStaff}>Add Staff</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {customer.staff.map((member) => (
                    <div 
                      key={member.id} 
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors border border-transparent hover:border-muted"
                      onClick={() => navigate(`/partner-tasks/${member.id}`)}
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={member.avatar} />
                        <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold truncate">{member.name}</span>
                        <span className="text-xs text-muted-foreground truncate">{member.position}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 ml-auto text-muted-foreground" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <h3 className="text-xl font-bold flex items-center gap-2 shrink-0">
                <FileText className="h-5 w-5 text-blue-600" /> Document Groups
              </h3>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  placeholder="Search documents..." 
                  className="pl-9 h-9"
                  value={docSearchTerm}
                  onChange={(e) => setDocSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Dialog open={isAddDocGroupOpen} onOpenChange={setIsAddDocGroupOpen}>
              <DialogTrigger render={
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <FolderPlus className="h-4 w-4 mr-2" /> New Group
                </Button>
              } />
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Document Group</DialogTitle>
                  <DialogDescription>Create a new group to organize customer documents.</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <Label htmlFor="doc-group-name">Group Name</Label>
                  <Input 
                    id="doc-group-name" 
                    placeholder="e.g. Legal, Technical, Marketing" 
                    value={newDocGroupName}
                    onChange={(e) => setNewDocGroupName(e.target.value)}
                  />
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDocGroupOpen(false)}>Cancel</Button>
                  <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddDocGroup}>Create Group</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-6">
            {customer.documentGroups.map((group) => {
              const filteredDocs = group.documents.filter(doc => 
                doc.name.toLowerCase().includes(docSearchTerm.toLowerCase()) ||
                doc.type.toLowerCase().includes(docSearchTerm.toLowerCase())
              );

              if (docSearchTerm && filteredDocs.length === 0) return null;

              return (
                <Card key={group.id} className="border-l-4 border-l-blue-600 overflow-hidden">
                  <CardHeader className="pb-2 bg-muted/5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <LayoutGrid className="h-4 w-4 text-muted-foreground" />
                        <CardTitle className="text-lg">{group.name}</CardTitle>
                        <Badge variant="secondary" className="ml-2 text-[10px] h-5">
                          {group.documents.length}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-blue-600"
                          onClick={() => {
                            setEditingDocGroup(group);
                            setIsEditDocGroupOpen(true);
                          }}
                        >
                          <Settings2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteDocGroup(group.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="w-px h-4 bg-border mx-1" />
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 text-xs gap-1.5"
                          onClick={() => {
                            setUploadingToGroupId(group.id);
                            setIsUploadDocOpen(true);
                          }}
                        >
                          <FileUp className="h-3.5 w-3.5" /> Upload
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      {filteredDocs.map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between p-4 rounded-xl border bg-muted/5 hover:bg-muted/10 transition-colors group">
                          <div className="flex items-center gap-4">
                            <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                              doc.type === 'Agreement' ? 'bg-blue-50 text-blue-600' :
                              doc.type === 'Technical' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-600'
                            }`}>
                              {doc.type === 'Agreement' ? <FileText className="h-5 w-5" /> :
                               doc.type === 'Technical' ? <FileCode className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-semibold text-sm">{doc.name}</span>
                              <div className="flex items-center gap-3 text-[10px] text-muted-foreground uppercase tracking-wider">
                                <span>{doc.type}</span>
                                <span>•</span>
                                <span>Added {doc.date}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-muted-foreground hover:text-blue-600"
                              onClick={() => {
                                setEditingDoc(doc);
                                setEditingDocGroupId(group.id);
                                setIsEditDocOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteDoc(group.id, doc.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      {group.documents.length === 0 && (
                        <div className="text-center py-6 border-2 border-dashed rounded-lg bg-muted/5">
                          <p className="text-xs text-muted-foreground">No documents in this group yet.</p>
                        </div>
                      )}
                      {docSearchTerm && filteredDocs.length === 0 && group.documents.length > 0 && (
                        <div className="text-center py-4">
                          <p className="text-xs text-muted-foreground">No documents matching "{docSearchTerm}" in this group.</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {customer.documentGroups.length === 0 && (
              <div className="text-center py-20 bg-muted/10 rounded-xl border-2 border-dashed">
                <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground">No document groups created yet.</p>
                <Button 
                  variant="link" 
                  className="text-blue-600"
                  onClick={() => setIsAddDocGroupOpen(true)}
                >
                  Create your first group
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <h3 className="text-xl font-bold flex items-center gap-2 shrink-0">
                <LayoutGrid className="h-5 w-5 text-blue-600" /> Task Groups
              </h3>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  placeholder="Search tasks..." 
                  className="pl-9 h-9"
                  value={taskSearchTerm}
                  onChange={(e) => setTaskSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Dialog open={isAddGroupOpen} onOpenChange={setIsAddGroupOpen}>
              <DialogTrigger render={
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" /> New Group
                </Button>
              } />
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Task Group</DialogTitle>
                  <DialogDescription>Create a new group to organize customer tasks.</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <Label htmlFor="group-name">Group Name</Label>
                  <Input 
                    id="group-name" 
                    placeholder="e.g. Q2 Marketing, Website Redesign" 
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                  />
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddGroupOpen(false)}>Cancel</Button>
                  <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddGroup}>Create Group</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-6">
            {[...customer.taskGroups]
              .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0))
              .map((group) => {
                const filteredTasks = group.tasks.filter(task => 
                  task.title.toLowerCase().includes(taskSearchTerm.toLowerCase()) ||
                  task.assignee.toLowerCase().includes(taskSearchTerm.toLowerCase())
                );

                if (taskSearchTerm && filteredTasks.length === 0) return null;

                return (
                  <Card key={group.id} className={`border-l-4 ${group.isPinned ? 'border-l-blue-600' : 'border-l-slate-200'} overflow-hidden`}>
                    <CardHeader className={`pb-2 ${group.isPinned ? 'bg-blue-50/30' : 'bg-muted/5'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg flex items-center gap-2">
                            {group.isPinned && <Pin className="h-3.5 w-3.5 text-blue-600 fill-blue-600" />}
                            {group.name}
                          </CardTitle>
                          <Badge variant="secondary" className="ml-2 text-[10px] h-5">
                            {group.tasks.length}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className={`h-8 w-8 ${group.isPinned ? 'text-blue-600' : 'text-muted-foreground'}`}
                            onClick={() => handleTogglePinTaskGroup(group.id)}
                          >
                            {group.isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-blue-600"
                            onClick={() => {
                              setEditingTaskGroup(group);
                              setIsEditTaskGroupOpen(true);
                            }}
                          >
                            <Settings2 className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteTaskGroup(group.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <div className="w-px h-4 bg-border mx-1" />
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 text-xs gap-1.5"
                            onClick={() => {
                              setAddingToTaskGroupId(group.id);
                              setIsAddTaskOpen(true);
                            }}
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Task
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="space-y-2">
                        {filteredTasks.map((task) => (
                          <div 
                            key={task.id} 
                            className="flex items-center justify-between p-3 rounded-xl border bg-muted/5 hover:bg-muted/10 transition-all cursor-pointer group"
                            onClick={() => navigate(`/customer-tasks/${id}/tasks/${task.id}`)}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`h-2.5 w-2.5 rounded-full ${
                                task.status === 'Completed' ? 'bg-green-500' :
                                task.status === 'In Progress' ? 'bg-blue-500' :
                                task.status === 'On Hold' ? 'bg-amber-500' : 'bg-slate-300'
                              }`} />
                              <div className="flex flex-col">
                                <span className="text-sm font-semibold group-hover:text-blue-600 transition-colors">{task.title}</span>
                                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                  <Clock className="h-2.5 w-2.5" />
                                  <span>Due: {task.dueDate}</span>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <Users className="h-2.5 w-2.5" /> {task.assignee}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex flex-col items-end gap-1">
                                <Badge variant={
                                  task.priority === 'Urgent' ? 'destructive' :
                                  task.priority === 'High' ? 'default' : 'secondary'
                                } className="text-[10px] h-5 px-1.5">
                                  {task.priority}
                                </Badge>
                                <div className="flex items-center gap-1.5">
                                  <div className="w-16 h-1 bg-muted rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-blue-600" 
                                      style={{ width: `${task.progress || 0}%` }} 
                                    />
                                  </div>
                                  <span className="text-[9px] font-medium text-muted-foreground">{task.progress || 0}%</span>
                                </div>
                              </div>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteTask(group.id, task.id);
                                }}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </div>
                          </div>
                        ))}
                        {group.tasks.length === 0 && (
                          <div className="text-center py-6 border-2 border-dashed rounded-lg bg-muted/5">
                            <p className="text-xs text-muted-foreground">No tasks in this group yet.</p>
                          </div>
                        )}
                        {taskSearchTerm && filteredTasks.length === 0 && group.tasks.length > 0 && (
                          <div className="text-center py-4">
                            <p className="text-xs text-muted-foreground">No tasks matching "{taskSearchTerm}" in this group.</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit Document Group Dialog */}
      <Dialog open={isEditDocGroupOpen} onOpenChange={setIsEditDocGroupOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Document Group</DialogTitle>
            <DialogDescription>Update the name of this document group.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="edit-doc-group-name">Group Name</Label>
            <Input 
              id="edit-doc-group-name" 
              value={editingDocGroup?.name || ''}
              onChange={(e) => editingDocGroup && setEditingDocGroup({...editingDocGroup, name: e.target.value})}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDocGroupOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleEditDocGroup}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Document Dialog */}
      <Dialog open={isUploadDocOpen} onOpenChange={setIsUploadDocOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
            <DialogDescription>Add a new document to this group.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-doc-name">Document Name</Label>
              <Input 
                id="new-doc-name" 
                placeholder="e.g. Service Agreement 2024" 
                value={newDocForm.name}
                onChange={(e) => setNewDocForm({...newDocForm, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-doc-type">Document Type</Label>
              <select 
                id="new-doc-type"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={newDocForm.type}
                onChange={(e) => setNewDocForm({...newDocForm, type: e.target.value as any})}
              >
                <option value="Agreement">Agreement</option>
                <option value="Technical">Technical</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadDocOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleUploadDoc}>Upload Document</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Document Dialog */}
      <Dialog open={isEditDocOpen} onOpenChange={setIsEditDocOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Document</DialogTitle>
            <DialogDescription>Update document details.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-doc-name">Document Name</Label>
              <Input 
                id="edit-doc-name" 
                value={editingDoc?.name || ''}
                onChange={(e) => editingDoc && setEditingDoc({...editingDoc, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-doc-type">Document Type</Label>
              <select 
                id="edit-doc-type"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={editingDoc?.type || 'Other'}
                onChange={(e) => editingDoc && setEditingDoc({...editingDoc, type: e.target.value as any})}
              >
                <option value="Agreement">Agreement</option>
                <option value="Technical">Technical</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDocOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleEditDoc}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Task Group Dialog */}
      <Dialog open={isEditTaskGroupOpen} onOpenChange={setIsEditTaskGroupOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Task Group</DialogTitle>
            <DialogDescription>Update the name of this task group.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="edit-group-name">Group Name</Label>
            <Input 
              id="edit-group-name" 
              value={editingTaskGroup?.name || ''}
              onChange={(e) => editingTaskGroup && setEditingTaskGroup({...editingTaskGroup, name: e.target.value})}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditTaskGroupOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleEditTaskGroup}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Task Dialog */}
      <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Task</DialogTitle>
            <DialogDescription>Create a new task for this group.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">Task Title</Label>
              <Input 
                id="task-title" 
                placeholder="e.g. Design Homepage" 
                value={newTaskForm.title}
                onChange={(e) => setNewTaskForm({...newTaskForm, title: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-desc">Description</Label>
              <textarea 
                id="task-desc"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Describe the task..."
                value={newTaskForm.description}
                onChange={(e) => setNewTaskForm({...newTaskForm, description: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-status">Status</Label>
                <select 
                  id="task-status"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={newTaskForm.status}
                  onChange={(e) => setNewTaskForm({...newTaskForm, status: e.target.value as any})}
                >
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-priority">Priority</Label>
                <select 
                  id="task-priority"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={newTaskForm.priority}
                  onChange={(e) => setNewTaskForm({...newTaskForm, priority: e.target.value as any})}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task-assignee">Assignee</Label>
                <Input 
                  id="task-assignee" 
                  placeholder="Name" 
                  value={newTaskForm.assignee}
                  onChange={(e) => setNewTaskForm({...newTaskForm, assignee: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-due">Due Date</Label>
                <Input 
                  id="task-due" 
                  type="date" 
                  value={newTaskForm.dueDate}
                  onChange={(e) => setNewTaskForm({...newTaskForm, dueDate: e.target.value})}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddTaskOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddTask}>Create Task</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
