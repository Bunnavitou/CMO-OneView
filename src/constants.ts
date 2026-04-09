import { Task, Budget, Campaign, Partner, Activity, Customer, Expense } from './types';

export const MOCK_PARTNERS: Partner[] = [
  {
    id: 'p1',
    name: 'Johnathan Wick',
    telephone: '+1 (555) 012-3456',
    telegram: '@jwick_leader',
    email: 'j.wick@continental.com',
    company: 'The Continental Group',
    position: 'CEO',
    role: 'Leader',
    avatar: 'https://picsum.photos/seed/p1/100',
  },
  {
    id: 'p2',
    name: 'Sarah Connor',
    telephone: '+1 (555) 987-6543',
    telegram: '@sconnor_partner',
    email: 's.connor@cyberdyne.io',
    company: 'Cyberdyne Systems',
    position: 'Operations Manager',
    role: 'Partner',
    avatar: 'https://picsum.photos/seed/p2/100',
  },
  {
    id: 'p3',
    name: 'Tony Stark',
    telephone: '+1 (555) 321-0987',
    telegram: '@iron_leader',
    email: 'tony@starkindustries.com',
    company: 'Stark Industries',
    position: 'Chief Technology Officer',
    role: 'Leader',
    avatar: 'https://picsum.photos/seed/p3/100',
  },
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'a1',
    partnerId: 'p1',
    type: 'Meeting',
    date: '2026-04-01',
    notes: 'Discussed Q3 strategic alignment and new market entry.',
    status: 'Completed',
  },
  {
    id: 'a2',
    partnerId: 'p1',
    type: 'Coffee Time',
    date: '2026-04-15',
    notes: 'Informal catch-up on industry trends.',
    status: 'Planned',
  },
  {
    id: 'a3',
    partnerId: 'p2',
    type: 'Dinner',
    date: '2026-03-25',
    notes: 'Celebrated successful product launch integration.',
    status: 'Completed',
  },
  {
    id: 'a4',
    partnerId: 'p3',
    type: 'Call',
    date: '2026-04-05',
    notes: 'Brief call regarding supply chain optimizations.',
    status: 'Completed',
  },
];

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    name: 'Global Tech Solutions',
    industry: 'Technology',
    email: 'contact@globaltech.com',
    telephone: '+1 (555) 111-2222',
    telegram: '@globaltech_support',
    logo: 'https://picsum.photos/seed/c1/100',
    staff: [
      {
        id: 's1',
        name: 'Alice Johnson',
        company: 'Global Tech Solutions',
        position: 'Project Manager',
        email: 'alice@globaltech.com',
        telephone: '+1 (555) 111-3333',
        telegram: '@alice_gt',
        role: 'Partner',
        avatar: 'https://picsum.photos/seed/s1/100',
      },
      {
        id: 's2',
        name: 'Bob Smith',
        company: 'Global Tech Solutions',
        position: 'Lead Developer',
        email: 'bob@globaltech.com',
        telephone: '+1 (555) 111-4444',
        telegram: '@bob_gt',
        role: 'Partner',
        avatar: 'https://picsum.photos/seed/s2/100',
      }
    ],
    taskGroups: [
      {
        id: 'tg1',
        name: 'Q2 Marketing Assets',
        isPinned: true,
        tasks: [
          {
            id: 'ct1',
            title: 'Social Media Banner Design',
            description: 'Create banners for LinkedIn and Twitter.',
            status: 'In Progress',
            priority: 'High',
            dueDate: '2026-04-20',
            assignee: 'Alice Smith',
            category: 'Customer',
            customerId: 'c1',
            progress: 45,
            comments: [
              { id: 'com1', author: 'Alice Smith', text: 'Drafting the initial concepts.', date: '2026-04-05' }
            ]
          },
          {
            id: 'ct2',
            title: 'Email Newsletter Template',
            description: 'Design a responsive email template for monthly updates.',
            status: 'Todo',
            priority: 'Medium',
            dueDate: '2026-05-01',
            assignee: 'Bob Smith',
            category: 'Customer',
            customerId: 'c1',
            progress: 0,
            comments: []
          }
        ]
      },
      {
        id: 'tg2',
        name: 'Website Overhaul',
        isPinned: false,
        tasks: [
          {
            id: 'ct3',
            title: 'Homepage Redesign',
            description: 'Modernize the homepage layout and hero section.',
            status: 'On Hold',
            priority: 'Urgent',
            dueDate: '2026-06-15',
            assignee: 'Alice Smith',
            category: 'Customer',
            customerId: 'c1',
            progress: 10,
            comments: []
          }
        ]
      }
    ],
    documentGroups: [
      {
        id: 'dg1',
        name: 'Legal & Agreements',
        documents: [
          { id: 'd1', name: 'Service Agreement 2026', type: 'Agreement', date: '2026-01-15' }
        ]
      },
      {
        id: 'dg2',
        name: 'Technical Documents',
        documents: [
          { id: 'd2', name: 'Technical Specification v1.2', type: 'Technical', date: '2026-02-10' }
        ]
      }
    ],
    activities: [
      { id: 'ca1', partnerId: 's1', type: 'Meeting', date: '2026-04-05', notes: 'Initial project kickoff meeting.', status: 'Completed' },
      { id: 'ca2', partnerId: 's2', type: 'Comment', date: '2026-04-07', notes: 'Waiting for brand guidelines from client.', status: 'Completed' }
    ]
  },
  {
    id: 'c2',
    name: 'Eco-Friendly Foods',
    industry: 'Food & Beverage',
    email: 'hello@ecofoods.org',
    telephone: '+1 (555) 222-3333',
    telegram: '@ecofoods_official',
    logo: 'https://picsum.photos/seed/c2/100',
    staff: [
      {
        id: 's3',
        name: 'Charlie Brown',
        company: 'Eco-Friendly Foods',
        position: 'CEO',
        email: 'charlie@ecofoods.org',
        telephone: '+1 (555) 222-4444',
        telegram: '@charlie_eco',
        role: 'Leader',
        avatar: 'https://picsum.photos/seed/s3/100',
      }
    ],
    taskGroups: [],
    documentGroups: [
      {
        id: 'dg3',
        name: 'General',
        documents: [
          { id: 'd3', name: 'Partnership MOU', type: 'Agreement', date: '2026-03-01' }
        ]
      }
    ],
    activities: []
  }
];

export const MOCK_TASKS: Task[] = [
  {
    id: '1',
    title: 'Partner Onboarding: TechCorp',
    description: 'Finalize the partnership agreement with TechCorp for Q3 integration.',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-04-15',
    assignee: 'Sarah Miller',
    category: 'Partner',
    progress: 60,
    comments: []
  },
  {
    id: '2',
    title: 'Customer Retention Strategy',
    description: 'Develop a new loyalty program for long-term customers.',
    status: 'Todo',
    priority: 'Medium',
    dueDate: '2026-04-20',
    assignee: 'John Doe',
    category: 'Customer',
    customerId: 'c1',
    progress: 0,
    comments: []
  },
  {
    id: '3',
    title: 'Product Launch: v2.0',
    description: 'Prepare marketing assets for the upcoming v2.0 product launch.',
    status: 'In Progress',
    priority: 'Urgent',
    dueDate: '2026-04-10',
    assignee: 'Alice Smith',
    category: 'Product',
    progress: 85,
    comments: []
  },
  {
    id: '4',
    title: 'Summer Campaign Planning',
    description: 'Finalize the budget and creative assets for the summer campaign.',
    status: 'Todo',
    priority: 'High',
    dueDate: '2026-05-01',
    assignee: 'Bob Wilson',
    category: 'Campaign',
    progress: 15,
    comments: []
  },
];

export const MOCK_BUDGETS: Budget[] = [
  { id: '1', category: 'Digital Ads', planned: 50000, actual: 42000, period: 'April 2026' },
  { id: '2', category: 'Events', planned: 30000, actual: 15000, period: 'April 2026' },
  { id: '3', category: 'Content Creation', planned: 20000, actual: 18500, period: 'April 2026' },
  { id: '4', category: 'Influencer Marketing', planned: 15000, actual: 12000, period: 'April 2026' },
];

export const MOCK_CAMPAIGNS: Campaign[] = [
  { id: '1', name: 'Spring Sale 2026', status: 'Active', budget: 100000, spent: 75000, roi: 3.5 },
  { id: '2', name: 'Product v2.0 Launch', status: 'Planned', budget: 150000, spent: 0, roi: 0 },
  { id: '3', name: 'Winter Clearance', status: 'Ended', budget: 80000, spent: 82000, roi: 4.2 },
];

export const MOCK_EXPENSES: Expense[] = [
  {
    id: 'e1',
    title: 'Dinner with Global Tech CEO',
    amount: 150.50,
    category: 'Dinner',
    date: '2026-04-05',
    status: 'Approved',
    submittedBy: 'Alice Johnson',
    description: 'Project kickoff dinner with Alice Johnson from Global Tech.',
    receiptUrl: 'https://picsum.photos/seed/receipt1/400/600',
    customerId: 'c1'
  },
  {
    id: 'e2',
    title: 'Coffee with Lead Dev',
    amount: 12.75,
    category: 'Coffee Time',
    date: '2026-04-07',
    status: 'Pending',
    submittedBy: 'Bob Smith',
    description: 'Technical discussion over coffee.',
    customerId: 'c1'
  },
  {
    id: 'e3',
    title: 'Lunch Meeting - Product Strategy',
    amount: 45.00,
    category: 'Lunch',
    date: '2026-04-08',
    status: 'Pending',
    submittedBy: 'Sarah Miller',
    description: 'Discussing Q3 roadmap.',
    partnerId: 'p1'
  }
];
