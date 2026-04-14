import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  language_preference: string | null;
  onboarding_complete: boolean | null;
  onboarding_completed: boolean | null;
}

export interface HealthProfile {
  id: string;
  profile_id: string;
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  average_cycle_length: number;
  average_period_length: number;
  last_period_start: string | null;
  goals: string | null;
  health_focus: 'pcos' | 'periods' | null;
  pcos_duration_category: '2_3_months' | '4_5_months' | 'above_5_months' | null;
}

export const useProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [healthProfile, setHealthProfile] = useState<HealthProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const normalizeHealthFocus = (focus: string | null | undefined): HealthProfile['health_focus'] => {
    if (focus === 'pcos' || focus === 'pcos_support') return 'pcos';
    if (focus === 'periods' || focus === 'period_tracking') return 'periods';
    return null;
  };

  const normalizeHealthProfile = (hp: any): HealthProfile | null => {
    if (!hp) return null;
    return {
      ...hp,
      health_focus: normalizeHealthFocus(hp.health_focus),
    } as HealthProfile;
  };

  const ensureProfileExists = async () => {
    if (!user) return null;

    const profilePayload = {
      id: user.id,
      email: user.email ?? null,
      full_name: (user.user_metadata?.full_name as string | undefined) ?? null,
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(profilePayload, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) {
      console.error('Failed to ensure profile exists:', error);
      return null;
    }

    return data as Profile;
  };

  const fetchProfile = async () => {
    if (!user) { setLoading(false); return; }

    const { data: currentProfile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      console.error('Failed to fetch profile:', profileError);
    }

    const resolvedProfile = currentProfile ?? (await ensureProfileExists());
    setProfile(resolvedProfile);

    if (resolvedProfile) {
      const { data: hp, error: hpError } = await supabase
        .from('user_health_profiles')
        .select('*')
        .eq('profile_id', user.id)
        .maybeSingle();

      if (hpError) {
        console.error('Failed to fetch health profile:', hpError);
      }

      setHealthProfile(normalizeHealthProfile(hp));
    } else {
      setHealthProfile(null);
    }

    setLoading(false);
  };

  useEffect(() => { fetchProfile(); }, [user]);

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return;

    const retryUpdates = { ...updates } as Partial<Profile>;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const { error } = await supabase
        .from('profiles')
        .update(retryUpdates)
        .eq('id', user.id);

      if (!error) {
        setProfile(prev => (prev ? { ...prev, ...retryUpdates } : null));
        return { error: null };
      }

      const message = error.message?.toLowerCase() ?? '';
      if (message.includes('onboarding_completed')) {
        delete (retryUpdates as any).onboarding_completed;
        continue;
      }
      if (message.includes('onboarding_complete')) {
        delete (retryUpdates as any).onboarding_complete;
        continue;
      }

      return { error };
    }

    const { error } = await supabase
      .from('profiles')
      .update(retryUpdates)
      .eq('id', user.id);
    if (!error) {
      setProfile(prev => (prev ? { ...prev, ...retryUpdates } : null));
    }
    return { error };
  };

  const upsertHealthProfile = async (updates: Partial<HealthProfile>) => {
    if (!user) return;

    const withProfile = { ...updates, profile_id: user.id } as any;

    const payloads = [withProfile];
    if (withProfile.health_focus === 'pcos') {
      payloads.push({ ...withProfile, health_focus: 'pcos_support' });
    } else if (withProfile.health_focus === 'periods') {
      payloads.push({ ...withProfile, health_focus: 'period_tracking' });
    }

    let lastError: any = null;

    for (const payload of payloads) {
      const upsertResult = await supabase
        .from('user_health_profiles')
        .upsert(payload, { onConflict: 'profile_id' })
        .select()
        .single();

      if (!upsertResult.error) {
        setHealthProfile(normalizeHealthProfile(upsertResult.data));
        return { error: null };
      }

      lastError = upsertResult.error;

      const upsertErrorMessage = upsertResult.error.message?.toLowerCase() ?? '';
      const missingConflictTarget = upsertErrorMessage.includes('no unique or exclusion constraint');
      if (!missingConflictTarget) {
        continue;
      }

      const existingResult = await supabase
        .from('user_health_profiles')
        .select('id')
        .eq('profile_id', user.id)
        .maybeSingle();

      if (existingResult.error) {
        lastError = existingResult.error;
        continue;
      }

      if (existingResult.data) {
        const updateResult = await supabase
          .from('user_health_profiles')
          .update(payload)
          .eq('profile_id', user.id)
          .select()
          .single();

        if (!updateResult.error) {
          setHealthProfile(normalizeHealthProfile(updateResult.data));
          return { error: null };
        }

        lastError = updateResult.error;
      } else {
        const insertResult = await supabase
          .from('user_health_profiles')
          .insert(payload)
          .select()
          .single();

        if (!insertResult.error) {
          setHealthProfile(normalizeHealthProfile(insertResult.data));
          return { error: null };
        }

        lastError = insertResult.error;
      }
    }

    return { error: lastError };
  };

  return { profile, healthProfile, loading, updateProfile, upsertHealthProfile, refetch: fetchProfile };
};
