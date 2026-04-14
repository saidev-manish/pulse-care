-- Migrate legacy health_focus values to the new onboarding values.
UPDATE public.user_health_profiles
SET health_focus = CASE
  WHEN health_focus = 'pcos_support' THEN 'pcos'
  WHEN health_focus = 'period_tracking' THEN 'periods'
  ELSE health_focus
END;

-- Enforce only the new allowed values.
ALTER TABLE public.user_health_profiles
DROP CONSTRAINT IF EXISTS user_health_profiles_health_focus_check;

ALTER TABLE public.user_health_profiles
ADD CONSTRAINT user_health_profiles_health_focus_check
CHECK (health_focus IN ('pcos', 'periods'));
