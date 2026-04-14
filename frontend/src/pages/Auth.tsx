import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Heart, ArrowLeft, Loader2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [isSignup, setIsSignup] = useState(searchParams.get('mode') === 'signup');
  const [isForgot, setIsForgot] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const { signIn, signUp, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isForgot) {
        const { error } = await resetPassword(email);
        if (error) throw error;
        toast.success('Password reset email sent!');
        setIsForgot(false);
      } else if (isSignup) {
        const { error } = await signUp(email, password, fullName);
        if (error) throw error;
        toast.success('Account created! Check your email to confirm.');
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
        navigate('/');
      }
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-soft-pink to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <Heart className="h-6 w-6 text-primary-foreground" />
            <span className="font-display text-2xl text-foreground">Pulse Care</span>
          </Link>
          <h1 className="text-2xl font-medium text-foreground">
            {isForgot ? 'Reset Password' : isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isForgot ? 'Enter your email to receive a reset link' : isSignup ? 'Start your wellness journey' : 'Log in to continue your journey'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card shadow-card rounded-lg p-6 space-y-4">
          {isSignup && !isForgot && (
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your name" required />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          {!isForgot && (
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required minLength={6} />
            </div>
          )}
          <Button type="submit" className="w-full rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            {isForgot ? 'Send Reset Link' : isSignup ? 'Create Account' : 'Log In'}
          </Button>

          {!isForgot && (
            <button type="button" onClick={() => setIsForgot(true)} className="text-xs text-muted-foreground hover:text-foreground w-full text-center">
              Forgot password?
            </button>
          )}
        </form>

        <div className="text-center text-sm text-muted-foreground">
          {isForgot ? (
            <button onClick={() => setIsForgot(false)} className="flex items-center gap-1 mx-auto hover:text-foreground">
              <ArrowLeft className="h-3 w-3" /> Back to login
            </button>
          ) : (
            <button onClick={() => setIsSignup(!isSignup)} className="hover:text-foreground">
              {isSignup ? 'Already have an account? Log in' : "Don't have an account? Sign up"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
