import { useEffect, useState, useMemo } from 'react';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { CalendarDays, Droplets, Moon, Activity, TrendingUp, Heart, ArrowRight, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { addDays, differenceInDays, format } from 'date-fns';

const CycleDial = ({ currentDay, cycleLength, phase }: { currentDay: number; cycleLength: number; phase: string }) => {
  const progress = (currentDay / cycleLength) * 100;
  const circumference = 2 * Math.PI * 58;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-40 h-40 mx-auto">
      <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r="58" fill="none" stroke="hsl(var(--border))" strokeWidth="4" />
        <circle cx="64" cy="64" r="58" fill="none" stroke="hsl(var(--primary-foreground))" strokeWidth="4" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className="wellness-transition" />
      </svg>
      <div className="text-center z-10">
        <p className="text-2xl font-display font-semibold text-foreground">Day {currentDay}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{phase}</p>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) => (
  <div className={`p-4 rounded-md ${color} space-y-2`}>
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-foreground/60" />
      <span className="text-xs text-muted-foreground font-medium">{label}</span>
    </div>
    <p className="text-lg font-semibold text-foreground">{value}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const { profile, healthProfile } = useProfile();
  const [todayLog, setTodayLog] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from('daily_logs').select('*').eq('profile_id', user.id).eq('log_date', format(new Date(), 'yyyy-MM-dd')).single()
      .then(({ data }) => setTodayLog(data));
    supabase.from('notifications').select('*').eq('profile_id', user.id).eq('read', false).order('created_at', { ascending: false }).limit(3)
      .then(({ data }) => setNotifications(data || []));
  }, [user]);

  const cycleInfo = useMemo(() => {
    if (!healthProfile?.last_period_start) return { currentDay: 0, phase: 'Unknown', nextPeriod: null, ovulation: null };
    const start = new Date(healthProfile.last_period_start);
    const today = new Date();
    const daysSinceStart = differenceInDays(today, start);
    const cycleLen = healthProfile.average_cycle_length || 28;
    const periodLen = healthProfile.average_period_length || 5;
    const currentDay = (daysSinceStart % cycleLen) + 1;
    const ovulationDay = cycleLen - 14;
    let phase = 'Menstrual';
    if (currentDay > periodLen && currentDay <= ovulationDay) phase = 'Follicular';
    else if (currentDay > ovulationDay && currentDay <= ovulationDay + 2) phase = 'Ovulation';
    else if (currentDay > ovulationDay + 2) phase = 'Luteal';

    const daysUntilNext = cycleLen - currentDay;
    const nextPeriod = addDays(today, daysUntilNext);
    const daysUntilOvulation = ovulationDay - currentDay;

    return { currentDay, phase, nextPeriod: format(nextPeriod, 'MMM d'), ovulation: daysUntilOvulation > 0 ? `In ${daysUntilOvulation} days` : 'Passed', cycleLength: cycleLen };
  }, [healthProfile]);

  const wellnessScore = useMemo(() => {
    if (!todayLog) return '--';
    let score = 50;
    if (todayLog.sleep_hours >= 7) score += 15;
    if (todayLog.water_intake_liters >= 2) score += 15;
    if (todayLog.stress_level && todayLog.stress_level <= 4) score += 10;
    if (todayLog.exercise_minutes && todayLog.exercise_minutes > 0) score += 10;
    return Math.min(score, 100).toString();
  }, [todayLog]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-foreground">Hi, {profile?.full_name || 'there'} 👋</h1>
          <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>
      </div>

      {/* Cycle Dial */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card shadow-card rounded-lg p-6 text-center">
        <CycleDial currentDay={cycleInfo.currentDay || 1} cycleLength={cycleInfo.cycleLength || 28} phase={cycleInfo.phase} />
        <Link to="/daily-log">
          <Button className="mt-4 rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 gap-1" size="sm">
            Log Today <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={CalendarDays} label="Next Period" value={cycleInfo.nextPeriod || '--'} color="bg-soft-pink" />
        <StatCard icon={Heart} label="Ovulation" value={cycleInfo.ovulation || '--'} color="bg-lavender" />
        <StatCard icon={TrendingUp} label="Wellness Score" value={wellnessScore} color="bg-wellness-green" />
        <StatCard icon={Activity} label="Phase" value={cycleInfo.phase} color="bg-peach" />
      </div>

      {/* Today's Summary */}
      <div className="bg-card shadow-card rounded-lg p-5 space-y-3">
        <h3 className="font-semibold text-foreground text-sm font-body">Today's Summary</h3>
        {todayLog ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="flex items-center gap-2"><Moon className="h-4 w-4 text-muted-foreground" /><span>{todayLog.sleep_hours || '--'}h sleep</span></div>
            <div className="flex items-center gap-2"><Droplets className="h-4 w-4 text-muted-foreground" /><span>{todayLog.water_intake_liters || '--'}L water</span></div>
            <div className="flex items-center gap-2"><Activity className="h-4 w-4 text-muted-foreground" /><span>Stress: {todayLog.stress_level || '--'}/10</span></div>
            <div className="flex items-center gap-2"><Heart className="h-4 w-4 text-muted-foreground" /><span>Mood: {todayLog.mood || '--'}</span></div>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">No log for today yet.</p>
            <Button asChild variant="outline" size="sm" className="mt-2 rounded-full"><Link to="/daily-log">Log Now</Link></Button>
          </div>
        )}
      </div>

      {/* PCOS support section */}
      {healthProfile?.health_focus === 'pcos' && (
        <div className="bg-lavender shadow-card rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-secondary-foreground" />
            <h3 className="font-semibold text-foreground text-sm font-body">PCOS Wellness Support</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            {healthProfile.pcos_duration_category === '2_3_months' && 'Focus on building healthy habits: hydration, regular sleep, and gentle movement. You\'re just getting started!'}
            {healthProfile.pcos_duration_category === '4_5_months' && 'Consistency is key. Focus on anti-inflammatory foods, regular exercise, and tracking your symptoms daily.'}
            {healthProfile.pcos_duration_category === 'above_5_months' && 'Your detailed tracking helps identify patterns. Consider consulting a gynecologist if symptoms persist.'}
          </p>
          <Button asChild variant="outline" size="sm" className="rounded-full"><Link to="/remedies">View Your Plan</Link></Button>
        </div>
      )}

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="bg-card shadow-card rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground text-sm font-body">Recent Alerts</h3>
            <Link to="/notifications" className="text-xs text-primary-foreground hover:underline">View all</Link>
          </div>
          {notifications.map(n => (
            <div key={n.id} className="flex items-start gap-3 p-3 rounded-md bg-muted">
              <AlertTriangle className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-xs text-muted-foreground text-center px-4">
        Pulse Care provides wellness tracking and informational insights only. It does not diagnose, treat, or prevent medical conditions.
      </p>
    </div>
  );
};

export default Dashboard;
