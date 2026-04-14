import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { User, Globe, Heart, Bell, Lock, LogOut, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, signOut } = useAuth();
  const { profile, healthProfile, updateProfile, upsertHealthProfile } = useProfile();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [lang, setLang] = useState(profile?.language_preference || 'en');
  const [cycleLength, setCycleLength] = useState(healthProfile?.average_cycle_length?.toString() || '28');
  const [periodLength, setPeriodLength] = useState(healthProfile?.average_period_length?.toString() || '5');
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains('dark'));

  const handleSave = async () => {
    setSaving(true);
    await updateProfile({ full_name: fullName, phone, language_preference: lang });
    await upsertHealthProfile({ average_cycle_length: parseInt(cycleLength), average_period_length: parseInt(periodLength) });
    toast.success('Profile updated!');
    setSaving(false);
  };

  const toggleDark = (val: boolean) => {
    setDarkMode(val);
    document.documentElement.classList.toggle('dark', val);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-medium text-foreground">Profile & Settings</h1>

      {/* Personal Info */}
      <div className="bg-card shadow-card rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground font-body">Personal Information</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input value={fullName} onChange={e => setFullName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={user?.email || ''} disabled className="bg-muted" />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Optional" />
          </div>
          <div className="space-y-2">
            <Label>Language</Label>
            <Select value={lang} onValueChange={setLang}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">Hindi</SelectItem>
                <SelectItem value="te">Telugu</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Cycle Preferences */}
      <div className="bg-card shadow-card rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Heart className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground font-body">Cycle Preferences</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Average Cycle Length (days)</Label>
            <Input type="number" value={cycleLength} onChange={e => setCycleLength(e.target.value)} min="20" max="45" />
          </div>
          <div className="space-y-2">
            <Label>Average Period Length (days)</Label>
            <Input type="number" value={periodLength} onChange={e => setPeriodLength(e.target.value)} min="2" max="10" />
          </div>
        </div>
        {healthProfile?.health_focus && (
          <div className="text-sm text-muted-foreground">
            Health Focus: <span className="font-medium text-foreground capitalize">{healthProfile.health_focus.replace('_', ' ')}</span>
            {healthProfile.pcos_duration_category && <span className="ml-2">({healthProfile.pcos_duration_category.replace(/_/g, ' ')})</span>}
          </div>
        )}
      </div>

      {/* Preferences */}
      <div className="bg-card shadow-card rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Bell className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm text-foreground font-body">Preferences</h3>
        </div>
        <div className="flex items-center justify-between">
          <div><p className="text-sm font-medium text-foreground">Dark Mode</p><p className="text-xs text-muted-foreground">Switch to dark theme</p></div>
          <Switch checked={darkMode} onCheckedChange={toggleDark} />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Button onClick={handleSave} disabled={saving} className="rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 px-8">
          {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />} Save Changes
        </Button>
        <Button variant="outline" onClick={handleSignOut} className="rounded-full gap-1">
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </div>

      <div className="text-center">
        <p className="text-xs text-muted-foreground">Your data is private and secure. Only you can access your health information.</p>
      </div>
    </div>
  );
};

export default Profile;
