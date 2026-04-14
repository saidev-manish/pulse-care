import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const testimonials = [
  { name: 'Priya S.', text: 'Pulse Care helped me understand my PCOS patterns. The lifestyle insights are so helpful and encouraging.', rating: 5 },
  { name: 'Sarah M.', text: 'Finally a period tracker that feels thoughtful and private. I love the daily logging and sleep insights.', rating: 5 },
  { name: 'Ananya R.', text: 'The wellness plans are gentle and practical. It encouraged me to see my doctor when my cycles got irregular.', rating: 5 },
];

const TestimonialsSection = () => (
  <section className="py-20 lg:py-28 bg-background">
    <div className="container mx-auto px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16 space-y-4">
        <p className="text-label">Testimonials</p>
        <h2 className="text-3xl md:text-4xl font-medium text-foreground">Trusted by women everywhere</h2>
      </motion.div>
      <div className="grid md:grid-cols-3 gap-6">
        {testimonials.map((t, i) => (
          <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="p-6 rounded-lg bg-card shadow-card space-y-4">
            <div className="flex gap-1">{Array.from({ length: t.rating }).map((_, j) => <Star key={j} className="h-4 w-4 fill-primary-foreground text-primary-foreground" />)}</div>
            <p className="text-sm text-muted-foreground leading-relaxed italic">"{t.text}"</p>
            <p className="text-sm font-semibold text-foreground">{t.name}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsSection;
