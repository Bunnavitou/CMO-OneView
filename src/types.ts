export type TaskStatus = 'Todo' | 'In Progress' | 'Completed' | 'On Hold';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Comment {
  id: string;
  author: string;
  text: string;
  date: string;
  avatar?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assignee: string;
  category: 'Partner' | 'Customer' | 'Product' | 'Campaign';
  customerId?: string; // Optional link to a customer
  progress: number; // 0-100
  comments: Comment[];
}

export interface TaskGroup {
  id: string;
  name: string;
  tasks: Task[];
  isPinned?: boolean;
}

export interface Document {
  id: string;
  name: string;
  type: 'Agreement' | 'Technical' | 'Other';
  date: string;
  url?: string;
}

export interface DocumentGroup {
  id: string;
  name: string;
  documents: Document[];
}

export interface Customer {
  id: string;
  name: string;
  industry: string;
  email: string;
  telephone: string;
  telegram: string;
  logo?: string;
  staff: Partner[];
  taskGroups: TaskGroup[];
  documentGroups: DocumentGroup[];
  activities: Activity[];
}

export interface Partner {
  id: string;
  name: string;
  telephone: string;
  telegram: string;
  email: string;
  company: string;
  position: string;
  role: 'Partner' | 'Leader';
  avatar?: string;
}

export interface Activity {
  id: string;
  partnerId: string;
  type: 'Meeting' | 'Coffee Time' | 'Call' | 'Dinner' | 'Event' | 'Task' | 'Comment';
  date: string;
  notes: string;
  status: 'Completed' | 'Planned' | 'Todo' | 'In Progress' | 'On Hold';
  fileName?: string;
  fileUrl?: string;
}

export interface Budget {
  id: string;
  category: string;
  planned: number;
  actual: number;
  period: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'Active' | 'Planned' | 'Ended';
  budget: number;
  spent: number;
  roi: number;
}

export type ExpenseStatus = 'Pending' | 'Approved' | 'Rejected';
export type ExpenseCategory = 'Dinner' | 'Lunch' | 'Coffee Time' | 'Travel' | 'Other';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  status: ExpenseStatus;
  submittedBy: string;
  description: string;
  receiptUrl?: string;
  customerId?: string;
  partnerId?: string;
}
