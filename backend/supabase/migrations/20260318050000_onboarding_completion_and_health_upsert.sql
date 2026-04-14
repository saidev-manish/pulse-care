ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT false;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS language_preference TEXT;

ALTER TABLE public.user_health_profiles
ADD COLUMN IF NOT EXISTS health_focus TEXT;

ALTER TABLE public.user_health_profiles
ADD COLUMN IF NOT EXISTS pcos_duration_category TEXT;

-- Keep compatibility with older profile schema that used onboarding_complete.
UPDATE public.profiles
SET onboarding_completed = COALESCE(onboarding_completed, onboarding_complete, false)
WHERE onboarding_completed IS DISTINCT FROM COALESCE(onboarding_complete, false);

-- Ensure upsert on profile_id is safe by deduplicating and enforcing uniqueness.
WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY profile_id
      ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST, id DESC
    ) AS rn
  FROM public.user_health_profiles
)
DELETE FROM public.user_health_profiles target
USING ranked
WHERE target.id = ranked.id
  AND ranked.rn > 1;

CREATE UNIQUE INDEX IF NOT EXISTS user_health_profiles_profile_id_unique
ON public.user_health_profiles (profile_id);
