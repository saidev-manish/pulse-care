import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/hooks/useProfile';
import { Utensils, Droplets, Dumbbell, Moon, Heart, Sparkles, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const categoryIcons: Record<string, any> = {
  nutrition: Utensils, hydration: Droplets, exercise: Dumbbell, sleep: Moon, self_care: Heart, stress: Sparkles, lifestyle: Sparkles,
};

const categoryColors: Record<string, string> = {
  nutrition: 'bg-wellness-green', hydration: 'bg-lavender', exercise: 'bg-soft-pink', sleep: 'bg-peach', self_care: 'bg-soft-pink', stress: 'bg-lavender', lifestyle: 'bg-peach',
};

const pcosPlanContent = {
  '2_3_months': {
    title: 'Beginner Wellness Support',
    items: ['Focus on hydration — aim for 2+ liters of water daily', 'Include anti-inflammatory foods like turmeric and leafy greens', 'Start with 15-minute gentle walks', 'Establish a regular sleep schedule', 'Track your mood and symptoms daily', 'Practice 5-minute breathing exercises'],
  },
  '4_5_months': {
    title: 'Moderate Wellness Support',
    items: ['Build routine consistency with daily logging', 'Prioritize anti-inflammatory meal prep', 'Increase exercise to 30 minutes, 4x per week', 'Focus on symptom pattern tracking', 'Manage stress with meditation or yoga', 'Reduce processed sugar intake'],
  },
  'above_5_months': {
    title: 'Advanced Wellness Support',
    items: ['Detailed daily symptom and lifestyle tracking', 'Strong focus on cycle regularity patterns', 'Long-term nutritional planning', 'Regular exercise routine (strength + cardio)', 'Consider consulting a gynecologist for evaluation', 'Monitor weight and hormonal health markers'],
  },
};

const Remedies = () => {
  const { healthProfile } = useProfile();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    supabase.from('recommendations').select('*').order('category').then(({ data }) => setRecommendations(data || []));
  }, []);

  const categories = ['all', ...new Set(recommendations.map(r => r.category))];
  const filtered = filter === 'all' ? recommendations : recommendations.filter(r => r.category === filter);

  const plan = healthProfile?.health_focus === 'pcos' && healthProfile?.pcos_duration_category
    ? pcosPlanContent[healthProfile.pcos_duration_category as keyof typeof pcosPlanContent] : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-foreground">Remedies & Recommendations</h1>
        <p className="text-sm text-muted-foreground">Wellness suggestions based on your health profile</p>
      </div>

      {/* PCOS Wellness Plan */}
      {plan && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-lavender shadow-card rounded-lg p-6 space-y-4">
          <h3 className="font-semibold text-foreground font-body">{plan.title}</h3>
          <p className="text-xs text-muted-foreground">Your personalized wellness plan based on your PCOS journey</p>
          <ul className="space-y-2">
            {plan.items.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary-foreground shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={cn("px-3 py-1.5 rounded-full text-xs capitalize wellness-transition",
              filter === c ? "bg-primary-foreground text-primary font-medium" : "bg-muted text-muted-foreground")}>
            {c === 'all' ? 'All' : c.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Recommendation cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        {filtered.map((r, i) => {
          const Icon = categoryIcons[r.category] || Sparkles;
          const color = categoryColors[r.category] || 'bg-muted';
          return (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card shadow-card rounded-lg p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className={cn("p-2 rounded-md", color)}><Icon className="h-4 w-4 text-foreground/60" /></div>
                <div>
                  <h4 className="font-semibold text-sm text-foreground">{r.title}</h4>
                  <p className="text-xs text-muted-foreground capitalize">{r.category.replace('_', ' ')}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{r.description}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="flex items-start gap-2 p-4 bg-peach rounded-lg">
        <AlertTriangle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground">These are wellness suggestions only. They do not replace professional medical advice. Consult a healthcare provider for persistent symptoms.</p>
      </div>
    </div>
  );
};

export default Remedies;
