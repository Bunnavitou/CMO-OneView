import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard,
  Users,
  UserCircle,
  Package,
  Megaphone,
  BarChart3,
  Bell,
  Globe, 
  LogOut, 
  User, 
  Settings, 
  Menu, 
  X, 
  ChevronRight,
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Card, CardContent } from '@/components/ui/card';
import Dashboard from './components/Dashboard';
import PartnerManagement from './components/PartnerManagement';
import CustomerManagement from './components/CustomerManagement';
import CustomerDetail from './components/CustomerDetail';
import TaskManagement from './components/TaskManagement';
import Reports from './components/Reports';
import PartnerDetail from './components/PartnerDetail';
import TaskDetail from './components/TaskDetail';
import Login from './auth/Login';
import RequireAuth from './auth/RequireAuth';
import { AuthProvider, useAuth } from './auth/AuthContext';

const SIDEBAR_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Users, label: 'Partner Tasks', path: '/partner-tasks' },
  { icon: UserCircle, label: 'Customer Tasks', path: '/customer-tasks' },
];

function Sidebar({ mobile = false, onClose = () => {} }) {
  const location = useLocation();

  return (
    <div className={`flex h-full flex-col gap-2 ${mobile ? '' : 'border-r bg-muted/20'}`}>
      <div className="flex h-16 items-center border-b px-6">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-blue-600" onClick={onClose}>
          <Megaphone className="h-6 w-6" />
          <span>CMO Master</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-4">
        <nav className="grid items-start px-4 text-sm font-medium gap-1">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all hover:text-primary ${
                  isActive 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
                {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="mt-auto p-4 border-t">
        <Card className="bg-blue-600 text-white border-none">
          <CardContent className="p-4 space-y-2">
            <p className="text-xs font-medium opacity-80">Upgrade to Pro</p>
            <p className="text-sm font-bold">Unlock Advanced Analytics</p>
            <Button size="sm" variant="secondary" className="w-full text-xs h-8">
              Upgrade Now
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Breadcrumbs() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (location.pathname === '/') return null;

  return (
    <nav className="flex px-6 py-3 text-sm font-medium text-muted-foreground border-b bg-background/50">
      <ol className="flex items-center space-x-2">
        <li>
          <Link to="/" className="hover:text-blue-600 transition-colors">Dashboard</Link>
        </li>
        {pathnames.map((value, index) => {
          const last = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          
          // Map technical paths to readable labels
          let label = value.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
          
          // Handle specific cases
          if (value === 'partner-tasks') label = 'Partner Tasks';
          if (value === 'customer-tasks') label = 'Customer Tasks';
          if (value === 'product-tasks') label = 'Product Tasks';
          if (value === 'campaign-tasks') label = 'Campaign Tasks';
          
          // If it's an ID (Level 3), we can use a generic label or try to be smart
          const isId = /^[a-z0-9-]+$/.test(value) && value.includes('-'); // Simple heuristic for IDs
          const isNumericId = /^\d+$/.test(value);
          
          if (isId || isNumericId || (index > 0 && pathnames[index-1].endsWith('tasks'))) {
            if (pathnames[index-1] === 'partner-tasks') label = 'Partner Profile';
            else if (pathnames[index-1] === 'customer-tasks') label = 'Customer Detail';
            else if (pathnames[index-1] === 'tasks') label = 'Task Detail';
            else if (index === 0 && value === 'tasks') label = 'Tasks';
          }

          return (
            <li key={to} className="flex items-center space-x-2">
              <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
              {last ? (
                <span className="text-foreground font-semibold">{label}</span>
              ) : (
                <Link to={to} className="hover:text-blue-600 transition-colors">
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function AppShell() {
  const [isMobile, setIsMobile] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="flex min-h-screen w-full bg-background font-sans antialiased">
        {/* Desktop Sidebar */}
        {!isMobile && (
          <aside className="fixed left-0 top-0 z-40 h-screen w-64">
            <Sidebar />
          </aside>
        )}

        {/* Main Content */}
        <div className={`flex flex-col flex-1 ${!isMobile ? 'pl-64' : ''}`}>
          {/* Topbar */}
          <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur px-4 md:px-6">
            {isMobile && (
              <Sheet>
                <SheetTrigger render={
                  <Button variant="outline" size="icon" className="shrink-0">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle navigation menu</span>
                  </Button>
                } />
                <SheetContent side="left" className="p-0 w-64">
                  <Sidebar mobile />
                </SheetContent>
              </Sheet>
            )}

            <div className="flex-1 flex items-center gap-4">
              {/* Search removed as per user request */}
            </div>

            <div className="flex items-center gap-2 md:gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger render={
                  <Button variant="ghost" size="icon" className="relative">
                    <Globe className="h-5 w-5" />
                  </Button>
                } />
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>English (US)</DropdownMenuItem>
                  <DropdownMenuItem>Khmer (KH)</DropdownMenuItem>
                  <DropdownMenuItem>Chinese (CN)</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger render={
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center bg-red-500 text-[10px]">
                      3
                    </Badge>
                  </Button>
                } />
                <DropdownMenuContent align="end" className="w-80">
                  <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <div className="max-h-80 overflow-auto">
                    {[
                      { title: 'New Partner Task', desc: 'Sarah assigned you a new task.', time: '2m ago' },
                      { title: 'Campaign Budget Alert', desc: 'Spring Sale is at 90% budget.', time: '1h ago' },
                      { title: 'Report Ready', desc: 'Q1 Performance report is generated.', time: '3h ago' },
                    ].map((n, i) => (
                      <DropdownMenuItem key={i} className="flex flex-col items-start p-3 gap-1">
                        <span className="font-bold text-sm">{n.title}</span>
                        <span className="text-xs text-muted-foreground">{n.desc}</span>
                        <span className="text-[10px] text-blue-600 font-medium">{n.time}</span>
                      </DropdownMenuItem>
                    ))}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="justify-center text-blue-600 font-medium">
                    View All Notifications
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger render={
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback>{user?.name?.charAt(0) ?? 'U'}</AvatarFallback>
                    </Avatar>
                  </Button>
                } />
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.name ?? 'User'}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user?.email ?? ''}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Edit Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Account Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600" onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 overflow-auto bg-muted/10">
            <Breadcrumbs />
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/partner-tasks" element={<PartnerManagement />} />
              <Route path="/partner-tasks/:id" element={<PartnerDetail />} />
              <Route path="/customer-tasks" element={<CustomerManagement />} />
              <Route path="/customer-tasks/:id" element={<CustomerDetail />} />
              <Route path="/customer-tasks/:id/tasks/:taskId" element={<TaskDetail />} />
              <Route path="/task-detail/:taskId" element={<TaskDetail />} />
            </Routes>
          </main>
        </div>
      </div>
  );
}

export default function App() {
  // Vite's BASE_URL ends with a trailing slash ("/" or "/cmo-oneview-web/").
  // Router's basename expects no trailing slash, so strip it.
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
  return (
    <AuthProvider>
      <Router basename={basename}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="*"
            element={
              <RequireAuth>
                <AppShell />
              </RequireAuth>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
