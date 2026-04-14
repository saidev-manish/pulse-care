import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Loader2, Check, Smile, Meh, Frown, Zap, CloudRain } from 'lucide-react';
import { cn } from '@/lib/utils';

const moods = [
  { value: 'great', icon: Smile, label: 'Great', color: 'bg-wellness-green' },
  { value: 'good', icon: Smile, label: 'Good', color: 'bg-soft-pink' },
  { value: 'okay', icon: Meh, label: 'Okay', color: 'bg-lavender' },
  { value: 'low', icon: Frown, label: 'Low', color: 'bg-peach' },
  { value: 'stressed', icon: Zap, label: 'Stressed', color: 'bg-destructive/10' },
];

const foodOptions = ['Balanced', 'Light', 'Heavy', 'Processed', 'Home Cooked'];
const exerciseOptions = ['Walking', 'Yoga', 'Running', 'Gym', 'Swimming', 'Dance', 'None'];

const DailyLog = () => {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [existingLog, setExistingLog] = useState<any>(null);
  const [mood, setMood] = useState('');
  const [sleepHours, setSleepHours] = useState([7]);
  const [waterIntake, setWaterIntake] = useState([2]);
  const [stressLevel, setStressLevel] = useState([5]);
  const [foodQuality, setFoodQuality] = useState('');
  const [exerciseType, setExerciseType] = useState('');
  const [exerciseMinutes, setExerciseMinutes] = useState('');
  const [weight, setWeight] = useState('');
  const [notes, setNotes] = useState('');
  const [symptoms, setSymptoms] = useState<any[]>([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<Record<string, number>>({});

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (!user) return;
    supabase.from('daily_logs').select('*').eq('profile_id', user.id).eq('log_date', today).single()
      .then(({ data }) => {
        if (data) {
          setExistingLog(data);
          setMood(data.mood || '');
          setSleepHours([data.sleep_hours || 7]);
          setWaterIntake([data.water_intake_liters || 2]);
          setStressLevel([data.stress_level || 5]);
          setFoodQuality(data.food_quality || '');
          setExerciseType(data.exercise_type || '');
          setExerciseMinutes(data.exercise_minutes?.toString() || '');
          setWeight(data.weight_kg?.toString() || '');
          setNotes(data.notes || '');
        }
      });
    supabase.from('symptoms').select('*').order('category').then(({ data }) => setSymptoms(data || []));
  }, [user]);

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = 1;
      return next;
    });
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const logData = {
      profile_id: user.id,
      log_date: today,
      mood,
      sleep_hours: sleepHours[0],
      water_intake_liters: waterIntake[0],
      stress_level: stressLevel[0],
      food_quality: foodQuality,
      exercise_type: exerciseType,
      exercise_minutes: exerciseMinutes ? parseInt(exerciseMinutes) : null,
      weight_kg: weight ? parseFloat(weight) : null,
      notes,
    };

    let logId: string;
    if (existingLog) {
      const { error } = await supabase.from('daily_logs').update(logData).eq('id', existingLog.id);
      if (error) { toast.error('Failed to update log'); setSaving(false); return; }
      logId = existingLog.id;
    } else {
      const { data, error } = await supabase.from('daily_logs').insert(logData).select().single();
      if (error) { toast.error('Failed to save log'); setSaving(false); return; }
      logId = data.id;
      setExistingLog(data);
    }

    // Save symptoms
    if (Object.keys(selectedSymptoms).length > 0) {
      await supabase.from('daily_log_symptoms').delete().eq('daily_log_id', logId);
      const symptomRows = Object.entries(selectedSymptoms).map(([symptom_id, severity]) => ({
        daily_log_id: logId, symptom_id, severity,
      }));
      await supabase.from('daily_log_symptoms').insert(symptomRows);
    }

    toast.success(existingLog ? 'Log updated!' : 'Daily log saved!');
    setSaving(false);
  };

  const groupedSymptoms = symptoms.reduce((acc, s) => {
    (acc[s.category] = acc[s.category] || []).push(s);
    return acc;
  }, {} as Record<string, typeof symptoms>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-foreground">Daily Health Log</h1>
          <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE, MMMM d')}</p>
        </div>
        {existingLog && <span className="inline-flex items-center gap-1 text-xs text-accent-foreground bg-wellness-green px-2 py-1 rounded-full"><Check className="h-3 w-3" /> Logged today</span>}
      </div>

      {/* Mood */}
      <div className="bg-card shadow-card rounded-lg p-5 space-y-3">
        <Label className="text-sm font-semibold">How are you feeling?</Label>
        <div className="flex flex-wrap gap-2">
          {moods.map(m => (
            <button key={m.value} onClick={() => setMood(m.value)}
              className={cn("flex items-center gap-2 px-4 py-2 rounded-full text-sm wellness-transition", mood === m.value ? `${m.color} ring-2 ring-pink-ring font-medium text-foreground` : "bg-muted text-muted-foreground hover:bg-muted/80")}>
              <m.icon className="h-4 w-4" /> {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-card shadow-card rounded-lg p-5 space-y-3">
          <Label className="text-sm font-semibold">Sleep: {sleepHours[0]}h</Label>
          <Slider value={sleepHours} onValueChange={setSleepHours} min={0} max={12} step={0.5} />
        </div>
        <div className="bg-card shadow-card rounded-lg p-5 space-y-3">
          <Label className="text-sm font-semibold">Water: {waterIntake[0]}L</Label>
          <Slider value={waterIntake} onValueChange={setWaterIntake} min={0} max={5} step={0.25} />
        </div>
        <div className="bg-card shadow-card rounded-lg p-5 space-y-3">
          <Label className="text-sm font-semibold">Stress: {stressLevel[0]}/10</Label>
          <Slider value={stressLevel} onValueChange={setStressLevel} min={1} max={10} step={1} />
        </div>
      </div>

      {/* Food & Exercise */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-card shadow-card rounded-lg p-5 space-y-3">
          <Label className="text-sm font-semibold">Food Quality</Label>
          <div className="flex flex-wrap gap-2">
            {foodOptions.map(f => (
              <button key={f} onClick={() => setFoodQuality(f)}
                className={cn("px-3 py-1.5 rounded-full text-xs wellness-transition", foodQuality === f ? "bg-soft-pink ring-1 ring-pink-ring text-foreground font-medium" : "bg-muted text-muted-foreground")}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-card shadow-card rounded-lg p-5 space-y-3">
          <Label className="text-sm font-semibold">Exercise</Label>
          <div className="flex flex-wrap gap-2">
            {exerciseOptions.map(e => (
              <button key={e} onClick={() => setExerciseType(e)}
                className={cn("px-3 py-1.5 rounded-full text-xs wellness-transition", exerciseType === e ? "bg-lavender ring-1 ring-pink-ring text-foreground font-medium" : "bg-muted text-muted-foreground")}>
                {e}
              </button>
            ))}
          </div>
          {exerciseType && exerciseType !== 'None' && (
            <Input type="number" placeholder="Minutes" value={exerciseMinutes} onChange={e => setExerciseMinutes(e.target.value)} className="mt-2" />
          )}
        </div>
      </div>

      {/* Symptoms */}
      <div className="bg-card shadow-card rounded-lg p-5 space-y-4">
        <Label className="text-sm font-semibold">Symptoms</Label>
        {Object.entries(groupedSymptoms).map(([cat, items]) => (
          <div key={cat} className="space-y-2">
            <p className="text-xs text-muted-foreground capitalize font-medium">{cat}</p>
            <div className="flex flex-wrap gap-2">
              {(items as any[]).map(s => (
                <button key={s.id} onClick={() => toggleSymptom(s.id)}
                  className={cn("px-3 py-1.5 rounded-full text-xs wellness-transition",
                    selectedSymptoms[s.id] ? "bg-soft-pink ring-1 ring-pink-ring text-foreground font-medium" : "bg-muted text-muted-foreground")}>
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Weight & Notes */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-card shadow-card rounded-lg p-5 space-y-2">
          <Label className="text-sm font-semibold">Weight (kg, optional)</Label>
          <Input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g. 60" step="0.1" />
        </div>
        <div className="bg-card shadow-card rounded-lg p-5 space-y-2">
          <Label className="text-sm font-semibold">Notes</Label>
          <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="How's your day going?" rows={3} />
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 px-8" size="lg">
        {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
        {existingLog ? 'Update Log' : 'Save Log'}
      </Button>
    </div>
  );
};

export default DailyLog;
