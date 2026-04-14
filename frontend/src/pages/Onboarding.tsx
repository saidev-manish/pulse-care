import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Heart, Globe, Activity, Calendar, ArrowRight, ArrowLeft, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { Calendar as CalendarUI } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', flag: '🇮🇳' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
];

const pcosDurations = [
  { value: '2_3_months' as const, label: '2–3 Months', desc: 'Recently noticed symptoms' },
  { value: '4_5_months' as const, label: '4–5 Months', desc: 'Experiencing ongoing symptoms' },
  { value: 'above_5_months' as const, label: 'Above 5 Months', desc: 'Long-term symptom management' },
];

const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [lang, setLang] = useState('en');
  const [healthFocus, setHealthFocus] = useState<'pcos' | 'periods' | null>(null);
  const [pcosDuration, setPcosDuration] = useState<string | null>(null);
  const [lastPeriod, setLastPeriod] = useState<Date | undefined>();
  const [cycleLength, setCycleLength] = useState('28');
  const [periodLength, setPeriodLength] = useState('5');
  const [saving, setSaving] = useState(false);
  const { profile, healthProfile, updateProfile, upsertHealthProfile } = useProfile();
  const navigate = useNavigate();
  const location = useLocation();

  const totalSteps = healthFocus === 'pcos' ? 4 : healthFocus === 'periods' ? 3 : 2;

  const hasPeriodDetails = Boolean(lastPeriod && cycleLength && periodLength);

  const canFinish =
    healthFocus === 'pcos'
      ? Boolean(pcosDuration) && hasPeriodDetails
      : healthFocus === 'periods'
        ? hasPeriodDetails
        : false;

  const getStepFromPath = () => {
    const currentPath = location.pathname;
    if (currentPath.endsWith('/language')) return 1;
    if (currentPath.endsWith('/select-option')) return 2;
    if (currentPath.endsWith('/pcos-duration')) return 3;
    return 1;
  };

  const next = () => setStep(s => s + 1);
  const back = () => setStep(s => s - 1);

  const finish = async () => {
    setSaving(true);
    try {
      // Step A: save selected health focus and health details.
      const healthResult = await upsertHealthProfile({
        health_focus: healthFocus!,
        pcos_duration_category: healthFocus === 'pcos' ? pcosDuration as any : null,
        last_period_start: lastPeriod ? format(lastPeriod, 'yyyy-MM-dd') : null,
        average_cycle_length: parseInt(cycleLength),
        average_period_length: parseInt(periodLength),
      });

      if (healthResult?.error) throw healthResult.error;

      // Step B: ensure PCOS duration is persisted for PCOS users.
      if (healthFocus === 'pcos' && pcosDuration) {
        const pcosDurationResult = await upsertHealthProfile({
          health_focus: 'pcos',
          pcos_duration_category: pcosDuration as any,
        });

        if (pcosDurationResult?.error) throw pcosDurationResult.error;
      }

      // Step C: mark onboarding complete in profiles.
      const profileResult = await updateProfile({
        language_preference: lang,
        onboarding_complete: true,
        onboarding_completed: true,
      });

      if (profileResult?.error) throw profileResult.error;

      toast.success('Welcome to Pulse Care!');
      navigate('/dashboard');
    } catch (err: any) {
      const message = err?.message || 'Failed to save. Please try again.';
      toast.error(message);
    }
    setSaving(false);
  };

  const slideVariants = {
    enter: { opacity: 0, x: 30 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 },
  };

  useEffect(() => {
    const initialStep = getStepFromPath();
    if (initialStep > 1) setStep(initialStep);
  }, [location.pathname]);

  useEffect(() => {
    if (profile?.language_preference) {
      setLang(profile.language_preference);
    }

    if (healthProfile?.health_focus) {
      setHealthFocus(healthProfile.health_focus);
    }

    if (healthProfile?.pcos_duration_category) {
      setPcosDuration(healthProfile.pcos_duration_category);
    }

    if (healthProfile?.last_period_start) {
      setLastPeriod(new Date(healthProfile.last_period_start));
    }

    if (healthProfile?.average_cycle_length) {
      setCycleLength(String(healthProfile.average_cycle_length));
    }

    if (healthProfile?.average_period_length) {
      setPeriodLength(String(healthProfile.average_period_length));
    }
  }, [profile, healthProfile]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-soft-pink to-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-2">
          <Heart className="h-8 w-8 text-primary-foreground mx-auto" />
          <h1 className="text-2xl font-medium text-foreground">Set up your profile</h1>
        </div>

        {/* Progress */}
        <div className="flex gap-2 justify-center">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} className={cn("h-1.5 rounded-full wellness-transition", i + 1 <= step ? "bg-primary-foreground w-8" : "bg-border w-6")} />
          ))}
        </div>

        <div className="bg-card shadow-card rounded-lg p-6 min-h-[320px] flex flex-col">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="lang" variants={slideVariants} initial="enter" animate="center" exit="exit" className="flex-1 space-y-6">
                <div className="text-center space-y-1">
                  <Globe className="h-6 w-6 text-primary-foreground mx-auto mb-2" />
                  <h2 className="text-lg font-semibold text-foreground font-body">Choose your language</h2>
                  <p className="text-sm text-muted-foreground">Select your preferred language</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {languages.map(l => (
                    <button key={l.code} onClick={() => setLang(l.code)}
                      className={cn("p-4 rounded-md text-left wellness-transition flex items-center gap-3",
                        lang === l.code ? "bg-primary ring-2 ring-pink-ring shadow-card" : "bg-muted hover:bg-muted/80")}>
                      <span className="text-2xl">{l.flag}</span>
                      <span className="font-medium text-sm text-foreground">{l.name}</span>
                      {lang === l.code && <Check className="h-4 w-4 text-primary-foreground ml-auto" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="focus" variants={slideVariants} initial="enter" animate="center" exit="exit" className="flex-1 space-y-6">
                <div className="text-center space-y-1">
                  <h2 className="text-lg font-semibold text-foreground font-body">What's your health focus?</h2>
                  <p className="text-sm text-muted-foreground">This helps us personalize your experience</p>
                </div>
                <div className="space-y-3">
                  <button onClick={() => setHealthFocus('pcos')}
                    className={cn("w-full p-5 rounded-md text-left wellness-transition",
                      healthFocus === 'pcos' ? "bg-lavender ring-2 ring-pink-ring shadow-card" : "bg-muted hover:bg-muted/80")}>
                    <div className="flex items-start gap-3">
                      <Activity className="h-5 w-5 text-secondary-foreground mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-foreground text-sm">PCOS / PCOD Support</h3>
                        <p className="text-xs text-muted-foreground mt-1">Track lifestyle patterns and receive wellness guidance to support hormonal balance.</p>
                      </div>
                      {healthFocus === 'pcos' && <Check className="h-4 w-4 text-primary-foreground ml-auto mt-0.5" />}
                    </div>
                  </button>
                  <button onClick={() => setHealthFocus('periods')}
                    className={cn("w-full p-5 rounded-md text-left wellness-transition",
                      healthFocus === 'periods' ? "bg-soft-pink ring-2 ring-pink-ring shadow-card" : "bg-muted hover:bg-muted/80")}>
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-primary-foreground mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-foreground text-sm">Period Tracking</h3>
                        <p className="text-xs text-muted-foreground mt-1">Track periods, symptoms, and daily health patterns with personalized insights.</p>
                      </div>
                      {healthFocus === 'periods' && <Check className="h-4 w-4 text-primary-foreground ml-auto mt-0.5" />}
                    </div>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && healthFocus === 'pcos' && (
              <motion.div key="pcos" variants={slideVariants} initial="enter" animate="center" exit="exit" className="flex-1 space-y-6">
                <div className="text-center space-y-1">
                  <h2 className="text-lg font-semibold text-foreground font-body">How long have you been experiencing symptoms?</h2>
                  <p className="text-sm text-muted-foreground">This helps us create your wellness support plan</p>
                </div>
                <div className="space-y-3">
                  {pcosDurations.map(d => (
                    <button key={d.value} onClick={() => setPcosDuration(d.value)}
                      className={cn("w-full p-4 rounded-md text-left wellness-transition",
                        pcosDuration === d.value ? "bg-lavender ring-2 ring-pink-ring shadow-card" : "bg-muted hover:bg-muted/80")}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-foreground text-sm">{d.label}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{d.desc}</p>
                        </div>
                        {pcosDuration === d.value && <Check className="h-4 w-4 text-primary-foreground" />}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {((step === 3 && healthFocus === 'periods') || (step === 4 && healthFocus === 'pcos')) && (
              <motion.div key="period-setup" variants={slideVariants} initial="enter" animate="center" exit="exit" className="flex-1 space-y-6">
                <div className="text-center space-y-1">
                  <h2 className="text-lg font-semibold text-foreground font-body">
                    {healthFocus === 'pcos' ? 'Your Personalized Wellness Plan' : 'Set up your cycle'}
                  </h2>
                  <p className="text-sm text-muted-foreground">Tell us about your cycle to get started</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Last period start date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !lastPeriod && "text-muted-foreground")}>
                          <Calendar className="mr-2 h-4 w-4" />
                          {lastPeriod ? format(lastPeriod, 'PPP') : 'Pick a date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarUI mode="single" selected={lastPeriod} onSelect={setLastPeriod} initialFocus className="p-3 pointer-events-auto" />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Cycle length (days)</Label>
                      <Input type="number" value={cycleLength} onChange={e => setCycleLength(e.target.value)} min="20" max="45" />
                    </div>
                    <div className="space-y-2">
                      <Label>Period length (days)</Label>
                      <Input type="number" value={periodLength} onChange={e => setPeriodLength(e.target.value)} min="2" max="10" />
                    </div>
                  </div>
                </div>
                {healthFocus === 'pcos' && pcosDuration && (
                  <div className="p-4 rounded-md bg-wellness-green space-y-2">
                    <h4 className="font-semibold text-sm text-accent-foreground">Your Wellness Focus</h4>
                    <p className="text-xs text-accent-foreground/80">
                      {pcosDuration === '2_3_months' && 'Beginner hormonal wellness support with food suggestions, water reminders, basic sleep improvements, and stress care tips.'}
                      {pcosDuration === '4_5_months' && 'Moderate wellness plan with routine consistency, anti-inflammatory foods, exercise guidance, and symptom tracking focus.'}
                      {pcosDuration === 'above_5_months' && 'Advanced support plan with detailed tracking, long-term lifestyle suggestions, and a recommendation to consult a gynecologist.'}
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-between mt-6 pt-4 border-t border-border">
            {step > 1 ? (
              <Button variant="ghost" onClick={back} className="gap-1"><ArrowLeft className="h-4 w-4" /> Back</Button>
            ) : <div />}
            {step < totalSteps ? (
              <Button onClick={next} className="gap-1 bg-primary-foreground text-primary hover:bg-primary-foreground/90 rounded-full px-6"
                disabled={(step === 2 && !healthFocus) || (step === 3 && healthFocus === 'pcos' && !pcosDuration)}>
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={finish} className="gap-1 bg-primary-foreground text-primary hover:bg-primary-foreground/90 rounded-full px-6" disabled={saving || !canFinish}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Get Started
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
