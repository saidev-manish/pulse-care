import { Heart, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useState } from 'react';

const LandingNav = () => {
  const [open, setOpen] = useState(false);
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-primary-foreground" />
          <span className="font-display text-xl text-foreground">Pulse Care</span>
        </Link>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm text-muted-foreground hover:text-foreground wellness-transition">Features</a>
          <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground wellness-transition">FAQ</a>
          <Button asChild variant="outline" size="sm" className="rounded-full">
            <Link to="/auth">Log In</Link>
          </Button>
          <Button asChild size="sm" className="rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90">
            <Link to="/auth?mode=signup">Start Free</Link>
          </Button>
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden bg-background border-b border-border p-4 space-y-3">
          <a href="#features" className="block text-sm text-muted-foreground" onClick={() => setOpen(false)}>Features</a>
          <a href="#faq" className="block text-sm text-muted-foreground" onClick={() => setOpen(false)}>FAQ</a>
          <Button asChild className="w-full rounded-full bg-primary-foreground text-primary">
            <Link to="/auth">Get Started</Link>
          </Button>
        </div>
      )}
    </nav>
  );
};

export default LandingNav;
