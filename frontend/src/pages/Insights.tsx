import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { AlertTriangle, TrendingUp, Droplets, Moon, Activity } from 'lucide-react';
import { format, subDays } from 'date-fns';

const Insights = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [logSymptoms, setLogSymptoms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd');
    Promise.all([
      supabase.from('daily_logs').select('*').eq('profile_id', user.id).gte('log_date', thirtyDaysAgo).order('log_date'),
      supabase.from('daily_log_symptoms').select('*, symptoms(name)').in('daily_log_id', []),
    ]).then(([{ data: logsData }]) => {
      setLogs(logsData || []);
      setLoading(false);
    });
  }, [user]);

  const chartData = useMemo(() => logs.map(l => ({
    date: format(new Date(l.log_date), 'MMM d'),
    sleep: l.sleep_hours || 0,
    water: l.water_intake_liters || 0,
    stress: l.stress_level || 0,
  })), [logs]);

  const insights = useMemo(() => {
    if (logs.length < 3) return [{ title: 'Keep Logging', body: 'Log at least 3 days to start seeing personalized insights.', type: 'info', icon: TrendingUp }];
    const results: any[] = [];
    const avgSleep = logs.reduce((s, l) => s + (l.sleep_hours || 0), 0) / logs.length;
    const avgWater = logs.reduce((s, l) => s + (l.water_intake_liters || 0), 0) / logs.length;
    const avgStress = logs.reduce((s, l) => s + (l.stress_level || 0), 0) / logs.length;

    if (avgSleep < 7) results.push({ title: 'Sleep & Comfort', body: `Your average sleep is ${avgSleep.toFixed(1)}h. Aim for 7-9 hours for better hormonal balance.`, type: 'lifestyle', icon: Moon });
    if (avgWater < 2) results.push({ title: 'Hydration Alert', body: `You're averaging ${avgWater.toFixed(1)}L of water. Try to reach at least 2L daily.`, type: 'lifestyle', icon: Droplets });
    if (avgStress > 6) results.push({ title: 'Stress Management', body: `Your average stress level is ${avgStress.toFixed(1)}/10. Consider calming routines and deep breathing.`, type: 'lifestyle', icon: Activity });
    if (results.length === 0) results.push({ title: 'Great Progress!', body: 'Your recent logs show healthy patterns. Keep up the good work!', type: 'positive', icon: TrendingUp });
    return results;
  }, [logs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-foreground">Insights</h1>
        <p className="text-sm text-muted-foreground">Personalized patterns from your last 30 days</p>
      </div>

      {/* Insight Cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        {insights.map((insight, i) => (
          <div key={i} className="bg-card shadow-card rounded-lg p-5 space-y-2">
            <div className="flex items-center gap-2">
              <insight.icon className="h-4 w-4 text-primary-foreground" />
              <h3 className="font-semibold text-sm text-foreground font-body">{insight.title}</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{insight.body}</p>
          </div>
        ))}
      </div>

      {/* Sleep & Water Chart */}
      {chartData.length > 0 && (
        <div className="bg-card shadow-card rounded-lg p-5 space-y-4">
          <h3 className="font-semibold text-sm text-foreground font-body">Sleep & Hydration Trends</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', fontSize: '12px' }} />
              <Line type="monotone" dataKey="sleep" stroke="hsl(252, 56%, 70%)" strokeWidth={2} name="Sleep (h)" dot={false} />
              <Line type="monotone" dataKey="water" stroke="hsl(200, 70%, 60%)" strokeWidth={2} name="Water (L)" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Stress Chart */}
      {chartData.length > 0 && (
        <div className="bg-card shadow-card rounded-lg p-5 space-y-4">
          <h3 className="font-semibold text-sm text-foreground font-body">Stress Levels</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', fontSize: '12px' }} />
              <Bar dataKey="stress" fill="hsl(330, 81%, 90%)" radius={[4, 4, 0, 0]} name="Stress" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Wellness Score */}
      <div className="bg-wellness-green shadow-card rounded-lg p-5 space-y-2">
        <h3 className="font-semibold text-sm text-accent-foreground font-body">Wellness Score</h3>
        <p className="text-sm text-accent-foreground/80">
          {logs.length >= 7 ? 'Based on your last 7 days of logging, your wellness score reflects sleep, hydration, stress, and activity patterns.' : 'Log for at least 7 days to get your wellness score breakdown.'}
        </p>
      </div>

      <div className="flex items-start gap-2 p-4 bg-peach rounded-lg">
        <AlertTriangle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground">These insights are informational only and not a diagnosis. Please consult a qualified healthcare provider for medical advice.</p>
      </div>
    </div>
  );
};

export default Insights;
