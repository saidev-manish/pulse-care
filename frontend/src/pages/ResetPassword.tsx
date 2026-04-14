import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

const ResetPassword = () => {
  const navigate = useNavigate();
  // This page handles the password reset callback
  // For now, redirect to auth
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes('type=recovery')) {
      navigate('/auth');
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-soft-pink to-background">
      <div className="bg-card shadow-card rounded-lg p-6 w-full max-w-md space-y-4">
        <h1 className="text-xl font-medium text-foreground text-center">Reset Your Password</h1>
        <p className="text-sm text-muted-foreground text-center">Enter your new password below.</p>
        <form className="space-y-4" onSubmit={async (e) => {
          e.preventDefault();
          const form = e.target as HTMLFormElement;
          const password = (form.elements.namedItem('password') as HTMLInputElement).value;
          const { supabase } = await import('@/lib/supabase');
          const { error } = await supabase.auth.updateUser({ password });
          if (error) {
            const { toast } = await import('sonner');
            toast.error(error.message);
          } else {
            const { toast } = await import('sonner');
            toast.success('Password updated!');
            navigate('/dashboard');
          }
        }}>
          <input name="password" type="password" placeholder="New password" minLength={6} required
            className="w-full px-3 py-2 rounded-md border border-border bg-background text-foreground text-sm" />
          <button type="submit" className="w-full bg-primary-foreground text-primary py-2 rounded-full text-sm font-medium hover:bg-primary-foreground/90">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
