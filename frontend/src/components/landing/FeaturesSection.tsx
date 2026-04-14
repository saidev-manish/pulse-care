import { motion } from 'framer-motion';
import { CalendarDays, BarChart3, Droplets, Moon, Activity, ShieldCheck } from 'lucide-react';

const features = [
  { icon: CalendarDays, title: 'Smart Predictions', desc: 'Cycle and ovulation forecasting based on your unique patterns.', color: 'bg-soft-pink' },
  { icon: BarChart3, title: 'Personalized Insights', desc: 'Correlations between sleep, hydration, stress, and symptoms.', color: 'bg-lavender' },
  { icon: Droplets, title: 'Lifestyle Logging', desc: 'Track water, food, sleep, mood, and exercise daily.', color: 'bg-wellness-green' },
  { icon: Moon, title: 'Sleep & Stress', desc: 'Monitor how rest and stress impact your hormonal health.', color: 'bg-peach' },
  { icon: Activity, title: 'PCOS Support', desc: 'Duration-based wellness plans for hormonal balance guidance.', color: 'bg-soft-pink' },
  { icon: ShieldCheck, title: 'Privacy First', desc: 'Your health data stays secure and belongs only to you.', color: 'bg-lavender' },
];

const FeaturesSection = () => (
  <section className="py-20 lg:py-28 bg-background" id="features">
    <div className="container mx-auto px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-16 space-y-4"
      >
        <p className="text-label">Features</p>
        <h2 className="text-3xl md:text-4xl font-medium text-foreground">Everything you need for hormonal wellness</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">Track, understand, and support your body through every phase of your cycle.</p>
      </motion.div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="group p-6 rounded-lg bg-card shadow-card hover:shadow-card-hover wellness-transition cursor-default"
          >
            <div className={`inline-flex p-3 rounded-md ${f.color} mb-4`}>
              <f.icon className="h-5 w-5 text-foreground/70" />
            </div>
            <h3 className="text-lg font-semibold text-foreground font-body mb-2">{f.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;
