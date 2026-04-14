import { motion } from 'framer-motion';

const steps = [
  { num: '01', title: 'Sign Up & Set Up', desc: 'Create your account and tell us about your health focus — period tracking or PCOS support.' },
  { num: '02', title: 'Log Daily', desc: 'Record your mood, sleep, water intake, symptoms, and exercise in under a minute.' },
  { num: '03', title: 'Get Insights', desc: 'Receive personalized wellness insights based on your unique patterns and data.' },
  { num: '04', title: 'Feel Better', desc: 'Follow tailored recommendations and track your progress toward hormonal wellness.' },
];

const HowItWorksSection = () => (
  <section className="py-20 lg:py-28 bg-surface">
    <div className="container mx-auto px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16 space-y-4">
        <p className="text-label">How It Works</p>
        <h2 className="text-3xl md:text-4xl font-medium text-foreground">Four simple steps to wellness</h2>
      </motion.div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {steps.map((s, i) => (
          <motion.div key={s.num} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground font-display text-xl font-semibold">{s.num}</div>
            <h3 className="text-lg font-semibold text-foreground font-body">{s.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorksSection;
