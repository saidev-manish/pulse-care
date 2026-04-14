import { motion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import heroImage from '@/assets/hero-wellness.png';
import { Link } from 'react-router-dom';

const HeroSection = () => (
  <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-gradient-to-b from-soft-pink via-background to-background">
    <div className="container mx-auto px-4 py-16 lg:py-24">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5">
            <Heart className="h-3.5 w-3.5 text-primary-foreground" />
            <span className="text-sm font-medium text-primary-foreground">Wellness Companion</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-medium tracking-tight text-foreground leading-tight">
            Care with every<br />
            <span className="text-primary-foreground">cycle.</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
            Track periods, understand your body, and improve daily wellness with personalized insights for better hormonal health.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg" className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 rounded-full px-8 gap-2">
              <Link to="/auth">Start Free <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full px-8 border-border hover:bg-muted">
              <Link to="/auth">Explore Insights</Link>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">No credit card required • Privacy-first health tracking</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative flex justify-center"
        >
          <div className="relative w-80 h-80 lg:w-96 lg:h-96">
            <div className="absolute inset-0 bg-gradient-to-br from-soft-pink to-lavender rounded-full blur-3xl opacity-50" />
            <img src={heroImage} alt="Wellness tracking illustration" className="relative z-10 w-full h-full object-contain" />
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default HeroSection;
