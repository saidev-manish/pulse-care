import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { motion } from 'framer-motion';

const faqs = [
  { q: 'Is Pulse Care a medical app?', a: 'No. Pulse Care provides wellness tracking and informational insights only. It does not diagnose, treat, or prevent medical conditions. Please consult a qualified doctor for medical advice.' },
  { q: 'How does PCOS support work?', a: 'Based on how long you\'ve experienced symptoms, we create a personalized wellness plan with lifestyle recommendations, reminders, and tracking tools to support hormonal balance.' },
  { q: 'Is my health data private?', a: 'Absolutely. Your data is encrypted and stored securely. Only you can access your health information. We never share or sell your data.' },
  { q: 'Can I track both periods and PCOS?', a: 'Yes! You can choose your primary health focus during onboarding and change it anytime from your profile settings.' },
  { q: 'Is Pulse Care free?', a: 'Yes, you can start tracking for free. All core features including period tracking, daily logging, and wellness insights are available at no cost.' },
];

const FAQSection = () => (
  <section className="py-20 lg:py-28 bg-surface" id="faq">
    <div className="container mx-auto px-4 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12 space-y-4">
        <p className="text-label">FAQ</p>
        <h2 className="text-3xl md:text-4xl font-medium text-foreground">Frequently asked questions</h2>
      </motion.div>
      <Accordion type="single" collapsible className="space-y-3">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`item-${i}`} className="bg-card shadow-card rounded-lg px-6 border-0">
            <AccordionTrigger className="text-left text-foreground font-medium font-body hover:no-underline py-5">{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground leading-relaxed pb-5">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);

export default FAQSection;
