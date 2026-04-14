import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/lib/supabase';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format, addDays, differenceInDays, parseISO } from 'date-fns';
import { CalendarDays, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface CycleRecord {
  id: string;
  period_start_date: string;
  period_end_date: string | null;
  cycle_length: number | null;
  predicted_next_period: string | null;
  predicted_ovulation_date: string | null;
}

const PeriodTracker = () => {
  const { user } = useAuth();
  const { healthProfile, upsertHealthProfile, refetch } = useProfile();
  const [cycles, setCycles] = useState<CycleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [showForm, setShowForm] = useState(false);

  const fetchCycles = async () => {
    if (!user) return;
    const { data } = await supabase.from('cycle_records').select('*').eq('profile_id', user.id).order('period_start_date', { ascending: false });
    setCycles(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchCycles(); }, [user]);

  const getPredictedCycleLength = (selectedStartDate: Date) => {
    const fallbackCycleLength = healthProfile?.average_cycle_length || 28;

    const previousStartDate = cycles
      .map((cycle) => new Date(cycle.period_start_date))
      .filter((date) => date < selectedStartDate)
      .sort((a, b) => b.getTime() - a.getTime())[0];

    if (!previousStartDate) return fallbackCycleLength;

    const observedCycleLength = differenceInDays(selectedStartDate, previousStartDate);
    const isValidCycleLength = observedCycleLength >= 20 && observedCycleLength <= 45;

    return isValidCycleLength ? observedCycleLength : fallbackCycleLength;
  };

  const handleSave = async () => {
    if (!user || !startDate) return;
    setSaving(true);
    const cycleLen = getPredictedCycleLength(startDate);
    const predicted = addDays(startDate, cycleLen);
    const ovulation = addDays(startDate, cycleLen - 14);
    const periodLength = endDate && endDate >= startDate ? differenceInDays(endDate, startDate) + 1 : healthProfile?.average_period_length || 5;

    const payload = {
      profile_id: user.id,
      period_start_date: format(startDate, 'yyyy-MM-dd'),
      period_end_date: endDate ? format(endDate, 'yyyy-MM-dd') : null,
      cycle_length: cycleLen,
      predicted_next_period: format(predicted, 'yyyy-MM-dd'),
      predicted_ovulation_date: format(ovulation, 'yyyy-MM-dd'),
    };

    const selectedDateKey = format(startDate, 'yyyy-MM-dd');
    const existingRecordForDate = cycles.find(
      (cycle) => cycle.period_start_date === selectedDateKey
    );

    const { error } = existingRecordForDate
      ? await supabase.from('cycle_records').update(payload).eq('id', existingRecordForDate.id)
      : await supabase.from('cycle_records').insert(payload);

    if (error) {
      toast.error(error.message || 'Failed to save');
      setSaving(false);
      return;
    }

    const profileUpdateResult = await upsertHealthProfile({
      last_period_start: selectedDateKey,
      average_cycle_length: cycleLen,
      average_period_length: periodLength,
    });

    if (profileUpdateResult?.error) {
      toast.error(profileUpdateResult.error.message || 'Saved period, but failed to sync profile data.');
      setSaving(false);
      return;
    }

    toast.success(`Period logged! Next period predicted on ${format(predicted, 'MMM d, yyyy')}`);
    setShowForm(false);
    setStartDate(undefined);
    setEndDate(undefined);
    await fetchCycles();
    await refetch();
    setSaving(false);
  };

  // Highlight dates on calendar
  const periodDates = cycles.flatMap(c => {
    const dates: Date[] = [];
    const start = parseISO(c.period_start_date);
    const end = c.period_end_date ? parseISO(c.period_end_date) : addDays(start, (healthProfile?.average_period_length || 5) - 1);
    for (let d = new Date(start); d <= end; d = addDays(d, 1)) dates.push(new Date(d));
    return dates;
  });

  const latestCycle = cycles[0];
  const predictedStartDate = latestCycle?.predicted_next_period
    ? parseISO(latestCycle.predicted_next_period)
    : healthProfile?.last_period_start
      ? addDays(parseISO(healthProfile.last_period_start), healthProfile?.average_cycle_length || 28)
      : null;

  const predictedPeriodDates = predictedStartDate
    ? Array.from(
        { length: healthProfile?.average_period_length || 5 },
        (_, i) => addDays(predictedStartDate, i)
      )
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-medium text-foreground">Period Tracker</h1>
        <Button onClick={() => setShowForm(!showForm)} className="rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 gap-1" size="sm">
          <Plus className="h-4 w-4" /> Log Period
        </Button>
      </div>

      {showForm && (
        <div className="bg-card shadow-card rounded-lg p-5 space-y-4">
          <h3 className="font-semibold text-foreground text-sm font-body">Log a Period</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start", !startDate && "text-muted-foreground")}>
                    <CalendarDays className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, 'PPP') : 'Select'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={startDate} onSelect={setStartDate} className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>End Date (optional)</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start", !endDate && "text-muted-foreground")}>
                    <CalendarDays className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, 'PPP') : 'Select'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={endDate} onSelect={setEndDate} className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <Button onClick={handleSave} disabled={!startDate || saving} className="rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90">
            {saving && <Loader2 className="h-4 w-4 animate-spin mr-1" />} Save Period
          </Button>
        </div>
      )}

      {/* Calendar view */}
      <div className="bg-card shadow-card rounded-lg p-5">
        <Calendar
          mode="multiple"
          selected={periodDates}
          modifiers={{
            predicted: predictedPeriodDates,
          }}
          className="p-3 pointer-events-auto mx-auto"
          modifiersStyles={{
            selected: { backgroundColor: 'hsl(330 81% 96%)', color: 'hsl(330 40% 30%)' },
            predicted: {
              backgroundColor: 'hsl(152 32% 86%)',
              color: 'hsl(152 30% 22%)',
              border: '1px dashed hsl(152 30% 55%)',
            },
          }}
        />
        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-soft-pink inline-block" /> Logged period
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-wellness-green border border-dashed border-emerald-600/60 inline-block" /> Predicted next period
          </span>
        </div>
      </div>

      {/* Cycle History */}
      <div className="bg-card shadow-card rounded-lg p-5 space-y-3">
        <h3 className="font-semibold text-foreground text-sm font-body">Cycle History</h3>
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> :
         cycles.length === 0 ? <p className="text-sm text-muted-foreground">No periods logged yet.</p> :
         <div className="space-y-2">
           {cycles.map(c => (
             <div key={c.id} className="flex items-center justify-between p-3 rounded-md bg-muted text-sm">
               <div>
                 <span className="font-medium text-foreground">{format(parseISO(c.period_start_date), 'MMM d, yyyy')}</span>
                 {c.period_end_date && <span className="text-muted-foreground"> – {format(parseISO(c.period_end_date), 'MMM d')}</span>}
               </div>
               <div className="text-xs text-muted-foreground">
                 {c.predicted_next_period && <span>Next: {format(parseISO(c.predicted_next_period), 'MMM d')}</span>}
               </div>
             </div>
           ))}
         </div>}
      </div>
    </div>
  );
};

export default PeriodTracker;
