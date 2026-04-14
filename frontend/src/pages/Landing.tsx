import LandingNav from '@/components/landing/LandingNav';
import HeroSection from '@/components/landing/HeroSection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import HowItWorksSection from '@/components/landing/HowItWorksSection';
import TestimonialsSection from '@/components/landing/TestimonialsSection';
import FAQSection from '@/components/landing/FAQSection';
import FooterSection from '@/components/landing/FooterSection';
import { motion } from 'framer-motion';
import { Heart, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const TwoPathsSection = () => (
  <section className="py-20 lg:py-28 bg-background">
    <div className="container mx-auto px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16 space-y-4">
        <p className="text-label">Choose Your Path</p>
        <h2 className="text-3xl md:text-4xl font-medium text-foreground">Two paths, one goal: your wellness</h2>
      </motion.div>
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {[
          { icon: Heart, title: 'Period Tracking', desc: 'Track periods, symptoms, and daily health patterns with personalized insights.', color: 'bg-soft-pink' },
          { icon: Activity, title: 'PCOS / PCOD Support', desc: 'Track lifestyle patterns and receive wellness guidance to support hormonal balance.', color: 'bg-lavender' },
        ].map((p, i) => (
          <motion.div key={p.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
            className="p-8 rounded-lg bg-card shadow-card hover:shadow-card-hover wellness-transition space-y-4">
            <div className={`inline-flex p-4 rounded-md ${p.color}`}><p.icon className="h-6 w-6 text-foreground/70" /></div>
            <h3 className="text-xl font-semibold font-body text-foreground">{p.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const StatsSection = () => (
  <section className="py-16 bg-soft-pink">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {[
          { val: '10K+', label: 'Active Users' },
          { val: '50K+', label: 'Cycles Tracked' },
          { val: '200K+', label: 'Daily Logs' },
          { val: '98%', label: 'User Satisfaction' },
        ].map(s => (
          <div key={s.label}><p className="text-2xl md:text-3xl font-display font-semibold text-primary-foreground">{s.val}</p><p className="text-sm text-primary-foreground/70 mt-1">{s.label}</p></div>
        ))}
      </div>
    </div>
  </section>
);

const TrustSection = () => (
  <section className="py-12 bg-wellness-green">
    <div className="container mx-auto px-4 text-center">
      <p className="text-sm text-accent-foreground leading-relaxed max-w-3xl mx-auto">
        <strong>Trust & Safety:</strong> Pulse Care provides wellness tracking and informational insights only.
        It does not diagnose, treat, or prevent medical conditions. Please consult a qualified doctor for medical advice.
      </p>
    </div>
  </section>
);

const CTASection = () => (
  <section className="py-20 lg:py-28 bg-gradient-to-b from-soft-pink to-background">
    <div className="container mx-auto px-4 text-center space-y-6">
      <h2 className="text-3xl md:text-4xl font-medium text-foreground">Ready to understand your body better?</h2>
      <p className="text-muted-foreground max-w-xl mx-auto">Join thousands of women taking charge of their hormonal wellness with Pulse Care.</p>
      <Button asChild size="lg" className="rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 px-10">
        <Link to="/auth">Start Your Journey</Link>
      </Button>
    </div>
  </section>
);

const Landing = () => (
  <div className="min-h-screen">
    <LandingNav />
    <HeroSection />
    <HowItWorksSection />
    <TwoPathsSection />
    <FeaturesSection />
    <StatsSection />
    <TrustSection />
    <TestimonialsSection />
    <FAQSection />
    <CTASection />
    <FooterSection />
  </div>
);

export default Landing;
