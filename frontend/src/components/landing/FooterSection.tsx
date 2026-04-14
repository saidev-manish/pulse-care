import { Heart } from 'lucide-react';

const FooterSection = () => (
  <footer className="py-12 bg-foreground text-background/80">
    <div className="container mx-auto px-4">
      <div className="grid md:grid-cols-4 gap-8 mb-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-pink-ring" />
            <span className="font-display text-xl text-background">Pulse Care</span>
          </div>
          <p className="text-sm text-background/60 leading-relaxed">Your hormonal health companion. Track, understand, and support your wellness journey.</p>
        </div>
        <div className="space-y-3">
          <h4 className="font-body font-semibold text-sm text-background">Product</h4>
          <ul className="space-y-2 text-sm text-background/60">
            <li>Period Tracking</li><li>PCOS Support</li><li>Daily Logging</li><li>Insights</li>
          </ul>
        </div>
        <div className="space-y-3">
          <h4 className="font-body font-semibold text-sm text-background">Resources</h4>
          <ul className="space-y-2 text-sm text-background/60">
            <li>Education</li><li>Wellness Articles</li><li>FAQ</li><li>Privacy Policy</li>
          </ul>
        </div>
        <div className="space-y-3">
          <h4 className="font-body font-semibold text-sm text-background">Contact</h4>
          <ul className="space-y-2 text-sm text-background/60">
            <li>support@pulsecare.app</li><li>Twitter</li><li>Instagram</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-background/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-background/40">
        <p>© 2026 Pulse Care. All rights reserved.</p>
        <p>Pulse Care provides wellness tracking and informational insights only. It does not diagnose, treat, or prevent medical conditions.</p>
      </div>
    </div>
  </footer>
);

export default FooterSection;
