import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Bell, Check, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    if (!user) return;
    const { data } = await supabase.from('notifications').select('*').eq('profile_id', user.id).order('created_at', { ascending: false });
    setNotifications(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchNotifications(); }, [user]);

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = async () => {
    if (!user) return;
    await supabase.from('notifications').update({ read: true }).eq('profile_id', user.id).eq('read', false);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-foreground">Notifications</h1>
          <p className="text-sm text-muted-foreground">{notifications.filter(n => !n.read).length} unread</p>
        </div>
        <Button variant="outline" size="sm" className="rounded-full" onClick={markAllRead}>
          <Check className="h-3 w-3 mr-1" /> Mark all read
        </Button>
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> :
       notifications.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <Bell className="h-10 w-10 text-muted-foreground/30 mx-auto" />
          <p className="text-sm text-muted-foreground">No notifications yet</p>
          <p className="text-xs text-muted-foreground">Reminders and alerts will appear here</p>
        </div>
       ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id} onClick={() => !n.read && markRead(n.id)}
              className={cn("p-4 rounded-lg bg-card shadow-card flex items-start gap-3 cursor-pointer wellness-transition",
                !n.read && "ring-1 ring-pink-ring bg-soft-pink/30")}>
              <Bell className={cn("h-4 w-4 mt-0.5 shrink-0", n.read ? "text-muted-foreground" : "text-primary-foreground")} />
              <div className="flex-1 min-w-0">
                <p className={cn("text-sm", n.read ? "text-muted-foreground" : "text-foreground font-medium")}>{n.title}</p>
                {n.body && <p className="text-xs text-muted-foreground mt-0.5">{n.body}</p>}
                <p className="text-xs text-muted-foreground/60 mt-1">{format(new Date(n.created_at), 'MMM d, h:mm a')}</p>
              </div>
              {!n.read && <span className="h-2 w-2 rounded-full bg-primary-foreground shrink-0 mt-1.5" />}
            </div>
          ))}
        </div>
       )}
    </div>
  );
};

export default Notifications;
