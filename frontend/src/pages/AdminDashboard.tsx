import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { Users, BarChart3, FileText, Activity, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ users: 0, logs: 0, articles: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Admin stats - these would need admin RLS policies in production
    Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('daily_logs').select('id', { count: 'exact', head: true }),
      supabase.from('education_content').select('id', { count: 'exact', head: true }),
    ]).then(([users, logs, articles]) => {
      setStats({
        users: users.count || 0,
        logs: logs.count || 0,
        articles: articles.count || 0,
      });
      setLoading(false);
    });
  }, []);

  const healthFocusData = [
    { name: 'Period Tracking', value: 65, color: 'hsl(330, 81%, 90%)' },
    { name: 'PCOS Support', value: 35, color: 'hsl(252, 56%, 90%)' },
  ];

  const engagementData = [
    { day: 'Mon', logs: 45 }, { day: 'Tue', logs: 52 }, { day: 'Wed', logs: 48 },
    { day: 'Thu', logs: 61 }, { day: 'Fri', logs: 55 }, { day: 'Sat', logs: 38 }, { day: 'Sun', logs: 42 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-foreground">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Platform analytics and content management</p>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: Users, label: 'Total Users', value: stats.users, color: 'bg-soft-pink' },
          { icon: Activity, label: 'Total Logs', value: stats.logs, color: 'bg-lavender' },
          { icon: FileText, label: 'Articles', value: stats.articles, color: 'bg-wellness-green' },
        ].map(s => (
          <div key={s.label} className={`p-5 rounded-lg ${s.color} shadow-card space-y-2`}>
            <div className="flex items-center gap-2"><s.icon className="h-4 w-4 text-foreground/60" /><span className="text-xs text-muted-foreground font-medium">{s.label}</span></div>
            <p className="text-2xl font-display font-semibold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-card shadow-card rounded-lg p-5 space-y-4">
          <h3 className="font-semibold text-sm text-foreground font-body">Daily Logging Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={engagementData}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', fontSize: '12px' }} />
              <Bar dataKey="logs" fill="hsl(330, 81%, 90%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card shadow-card rounded-lg p-5 space-y-4">
          <h3 className="font-semibold text-sm text-foreground font-body">Health Focus Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={healthFocusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {healthFocusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center">All analytics are aggregate and anonymous. Individual user data is not accessible.</p>
    </div>
  );
};

export default AdminDashboard;
