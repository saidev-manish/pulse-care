import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Heart, Home, CalendarDays, PenLine, BarChart3, BookOpen, Pill, Bell, Settings, LogOut, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard', icon: Home, label: 'Home' },
  { to: '/tracker', icon: CalendarDays, label: 'Tracker' },
  { to: '/daily-log', icon: PenLine, label: 'Log' },
  { to: '/insights', icon: BarChart3, label: 'Insights' },
  { to: '/remedies', icon: Pill, label: 'Remedies' },
  { to: '/education', icon: BookOpen, label: 'Learn' },
  { to: '/notifications', icon: Bell, label: 'Alerts' },
  { to: '/profile', icon: Settings, label: 'Profile' },
];

const bottomNavItems = navItems.slice(0, 5);

const NavItem = ({ item, collapsed, currentPath }: { item: typeof navItems[0]; collapsed?: boolean; currentPath: string }) => {
  const active = currentPath === item.to;
  return (
    <Link to={item.to} className={cn(
      "flex items-center gap-3 px-3 py-2.5 rounded-md wellness-transition text-sm",
      active ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground"
    )}>
      <item.icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span>{item.label}</span>}
    </Link>
  );
};

const AppLayout = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 flex items-center gap-2">
        <Heart className="h-5 w-5 text-primary-foreground" />
        <span className="font-display text-lg text-foreground">Pulse Care</span>
      </div>
      <nav className="flex-1 px-3 space-y-1 mt-4">
        {navItems.map(item => <NavItem key={item.to} item={item} currentPath={pathname} />)}
      </nav>
      <div className="p-3">
        <button onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-muted-foreground hover:bg-muted hover:text-foreground w-full wellness-transition">
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 bg-card border-r border-border flex-col fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Main */}
      <div className="flex-1 lg:ml-60 pb-20 lg:pb-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-20 bg-card/80 backdrop-blur-lg border-b border-border h-14 flex items-center px-4 justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-primary-foreground" />
            <span className="font-display text-foreground">Pulse Care</span>
          </div>
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon"><Menu className="h-5 w-5" /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SidebarContent />
            </SheetContent>
          </Sheet>
        </header>

        <main className="p-4 lg:p-8 max-w-6xl mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-card/80 backdrop-blur-lg border-t border-border">
        <div className="flex justify-around py-2">
          {bottomNavItems.map(item => {
            const active = pathname === item.to;
            return (
              <Link key={item.to} to={item.to} className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg wellness-transition",
                active ? "text-primary-foreground" : "text-muted-foreground"
              )}>
                <item.icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default AppLayout;
