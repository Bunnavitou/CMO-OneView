import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Task, TaskStatus, TaskPriority, Comment } from '../types';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  MessageSquare, 
  Send, 
  User, 
  Calendar,
  MoreVertical,
  Trash2,
  Edit
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function TaskDetail() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  
  const {data: fetchedTask, loading, error, reload} = useApi<Task>(taskId ? `/api/tasks/${taskId}` : null);
  const [task, setTask] = useState<Task | null>(null);
  const [newComment, setNewComment] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Task>>({});

  useEffect(() => {
    if (!fetchedTask) return;
    setTask(fetchedTask);
    setEditForm(fetchedTask);
  }, [fetchedTask]);

  if (loading) return <div className="p-6 text-muted-foreground">Loading task…</div>;
  if (error) return <div className="p-6 text-red-600">Failed: {error}</div>;
  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold">Task not found</h2>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  const handleAddComment = async () => {
    if (!newComment.trim() || !task) return;
    try {
      await api.post(`/api/tasks/${task.id}/comments`, {
        author: 'Current User',
        text: newComment,
      });
      reload();
      setNewComment('');
    } catch (err) {
      alert('Failed: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleSaveTask = async () => {
    if (!task) return;
    try {
      await api.patch(`/api/tasks/${task.id}`, {
        title: editForm.title,
        description: editForm.description,
        status: editForm.status,
        priority: editForm.priority,
        dueDate: editForm.dueDate,
        assignee: editForm.assignee,
        progress: editForm.progress,
        category: editForm.category,
      });
      reload();
      setIsEditing(false);
    } catch (err) {
      alert('Failed: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'In Progress': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'On Hold': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <Button variant="ghost" className="gap-2" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" /> Back to Customer
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
            <Edit className="h-4 w-4 mr-2" /> {isEditing ? 'Cancel Edit' : 'Edit Task'}
          </Button>
          <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10">
            <Trash2 className="h-4 w-4 mr-2" /> Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  {isEditing ? (
                    <Input 
                      value={editForm.title} 
                      onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                      className="text-2xl font-bold h-auto py-1"
                    />
                  ) : (
                    <CardTitle className="text-2xl font-bold">{task.title}</CardTitle>
                  )}
                  <CardDescription className="flex items-center gap-2">
                    <Badge variant="outline" className={getStatusColor(task.status)}>
                      {task.status}
                    </Badge>
                    <Badge variant={task.priority === 'Urgent' ? 'destructive' : 'secondary'}>
                      {task.priority} Priority
                    </Badge>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-muted-foreground">Description</Label>
                {isEditing ? (
                  <textarea 
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={editForm.description}
                    onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                  />
                ) : (
                  <p className="text-sm leading-relaxed text-slate-700">
                    {task.description || 'No description provided.'}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-muted-foreground">Progress</Label>
                  <span className="text-sm font-bold text-blue-600">{task.progress}%</span>
                </div>
                {isEditing ? (
                  <Input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={editForm.progress}
                    onChange={(e) => setEditForm({...editForm, progress: parseInt(e.target.value)})}
                    className="h-2"
                  />
                ) : (
                  <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 transition-all duration-500" 
                      style={{ width: `${task.progress}%` }} 
                    />
                  </div>
                )}
              </div>

              {isEditing && (
                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleSaveTask}>
                  Save Changes
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Comments Section */}
          <Card className="shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" /> Comments
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="https://picsum.photos/seed/user/100" />
                  <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                </Avatar>
                <div className="flex-1 flex gap-2">
                  <Input 
                    placeholder="Add a comment..." 
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  />
                  <Button size="icon" onClick={handleAddComment}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {task.comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3 group">
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={comment.avatar} />
                      <AvatarFallback>{comment.author.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold">{comment.author}</span>
                        <span className="text-[10px] text-muted-foreground">{comment.date}</span>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30 text-sm">
                        {comment.text}
                      </div>
                    </div>
                  </div>
                ))}
                {task.comments.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p className="text-sm italic">No comments yet. Start the conversation!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Task Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Person in Charge</Label>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/20 border">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback><User className="h-3 w-3" /></AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{task.assignee}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Due Date</Label>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/20 border">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">{task.dueDate}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Category</Label>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/20 border">
                  <Badge variant="outline">{task.category}</Badge>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>Last updated: Just now</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm bg-blue-600 text-white">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-blue-100">Task Status</p>
                  <p className="font-bold">{task.status}</p>
                </div>
              </div>
              <p className="text-xs text-blue-100 leading-relaxed">
                Keep the team updated by changing the status as you progress through the task.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
