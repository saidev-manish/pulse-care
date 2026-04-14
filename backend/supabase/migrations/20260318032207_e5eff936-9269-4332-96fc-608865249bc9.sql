
-- Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS for user_roles
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Profiles table
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  language_preference TEXT DEFAULT 'en',
  onboarding_complete BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- User health profiles
CREATE TABLE public.user_health_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  age INTEGER,
  height_cm NUMERIC,
  weight_kg NUMERIC,
  average_cycle_length INTEGER DEFAULT 28,
  average_period_length INTEGER DEFAULT 5,
  last_period_start DATE,
  goals TEXT,
  health_focus TEXT CHECK (health_focus IN ('pcos_support', 'period_tracking')),
  pcos_duration_category TEXT CHECK (pcos_duration_category IN ('2_3_months', '4_5_months', 'above_5_months')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
ALTER TABLE public.user_health_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own health profile" ON public.user_health_profiles FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Users can insert own health profile" ON public.user_health_profiles FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Users can update own health profile" ON public.user_health_profiles FOR UPDATE USING (auth.uid() = profile_id);

-- Cycle records
CREATE TABLE public.cycle_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  period_start_date DATE NOT NULL,
  period_end_date DATE,
  cycle_length INTEGER,
  predicted_next_period DATE,
  predicted_ovulation_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
ALTER TABLE public.cycle_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own cycles" ON public.cycle_records FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Users can insert own cycles" ON public.cycle_records FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Users can update own cycles" ON public.cycle_records FOR UPDATE USING (auth.uid() = profile_id);
CREATE POLICY "Users can delete own cycles" ON public.cycle_records FOR DELETE USING (auth.uid() = profile_id);

-- Daily logs
CREATE TABLE public.daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  log_date DATE DEFAULT CURRENT_DATE,
  mood TEXT,
  sleep_hours NUMERIC,
  water_intake_liters NUMERIC,
  food_quality TEXT,
  exercise_type TEXT,
  exercise_minutes INTEGER,
  stress_level INTEGER CHECK (stress_level BETWEEN 1 AND 10),
  weight_kg NUMERIC,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(profile_id, log_date)
);
ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own logs" ON public.daily_logs FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Users can insert own logs" ON public.daily_logs FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Users can update own logs" ON public.daily_logs FOR UPDATE USING (auth.uid() = profile_id);

-- Symptoms
CREATE TABLE public.symptoms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT
);
ALTER TABLE public.symptoms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view symptoms" ON public.symptoms FOR SELECT USING (true);

-- Daily log symptoms
CREATE TABLE public.daily_log_symptoms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_log_id UUID REFERENCES public.daily_logs(id) ON DELETE CASCADE NOT NULL,
  symptom_id UUID REFERENCES public.symptoms(id) NOT NULL,
  severity INTEGER CHECK (severity BETWEEN 1 AND 3)
);
ALTER TABLE public.daily_log_symptoms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own log symptoms" ON public.daily_log_symptoms FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.daily_logs WHERE id = daily_log_id AND profile_id = auth.uid())
);
CREATE POLICY "Users can insert own log symptoms" ON public.daily_log_symptoms FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.daily_logs WHERE id = daily_log_id AND profile_id = auth.uid())
);

-- Insights
CREATE TABLE public.insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  insight_type TEXT,
  confidence_level TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
ALTER TABLE public.insights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own insights" ON public.insights FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Users can insert own insights" ON public.insights FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Recommendations
CREATE TABLE public.recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  recommendation_type TEXT,
  target_group TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view recommendations" ON public.recommendations FOR SELECT USING (true);
CREATE POLICY "Admins can manage recommendations" ON public.recommendations FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  type TEXT,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = profile_id);
CREATE POLICY "Users can insert own notifications" ON public.notifications FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Education content
CREATE TABLE public.education_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  category TEXT,
  summary TEXT,
  content TEXT,
  image_url TEXT,
  published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
ALTER TABLE public.education_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published content" ON public.education_content FOR SELECT USING (published = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage content" ON public.education_content FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Saved articles
CREATE TABLE public.saved_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  education_content_id UUID REFERENCES public.education_content(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(profile_id, education_content_id)
);
ALTER TABLE public.saved_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own saved articles" ON public.saved_articles FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Users can save articles" ON public.saved_articles FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "Users can unsave articles" ON public.saved_articles FOR DELETE USING (auth.uid() = profile_id);

-- Risk flags
CREATE TABLE public.risk_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  risk_type TEXT NOT NULL,
  severity TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
ALTER TABLE public.risk_flags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own risk flags" ON public.risk_flags FOR SELECT USING (auth.uid() = profile_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_health_profiles_updated_at BEFORE UPDATE ON public.user_health_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed symptoms
INSERT INTO public.symptoms (name, category) VALUES
  ('Cramps', 'pain'), ('Headache', 'pain'), ('Back Pain', 'pain'), ('Breast Tenderness', 'pain'),
  ('Bloating', 'digestive'), ('Nausea', 'digestive'), ('Constipation', 'digestive'), ('Diarrhea', 'digestive'),
  ('Acne', 'skin'), ('Oily Skin', 'skin'), ('Dry Skin', 'skin'), ('Hair Loss', 'skin'),
  ('Fatigue', 'energy'), ('Insomnia', 'energy'), ('Low Energy', 'energy'),
  ('Mood Swings', 'emotional'), ('Anxiety', 'emotional'), ('Irritability', 'emotional'), ('Sadness', 'emotional'),
  ('Hot Flashes', 'hormonal'), ('Night Sweats', 'hormonal'), ('Irregular Bleeding', 'hormonal'), ('Heavy Flow', 'hormonal'), ('Light Flow', 'hormonal'),
  ('Weight Gain', 'metabolic'), ('Cravings', 'metabolic'), ('Excessive Thirst', 'metabolic');

-- Seed education content
INSERT INTO public.education_content (title, slug, category, summary, content, published) VALUES
  ('Understanding Your Menstrual Cycle', 'understanding-menstrual-cycle', 'menstrual_health', 'Learn about the four phases of your menstrual cycle and what happens in each.', 'Your menstrual cycle is divided into four main phases: Menstruation (days 1-5), the Follicular Phase (days 1-13), Ovulation (day 14), and the Luteal Phase (days 15-28). Each phase is characterized by different hormonal changes that affect your body and mood. Understanding these phases can help you plan activities, manage symptoms, and feel more in control of your health.', true),
  ('PCOS: What You Need to Know', 'pcos-what-to-know', 'pcos', 'A simple guide to understanding Polycystic Ovary Syndrome.', 'Polycystic Ovary Syndrome (PCOS) is a common hormonal condition affecting roughly 1 in 10 women of reproductive age. Common signs include irregular periods, excess androgen levels, and polycystic ovaries. While there is no cure, lifestyle changes including regular exercise, balanced nutrition, and stress management can significantly support hormonal balance. Always consult a healthcare provider for proper evaluation.', true),
  ('Sleep and Hormonal Health', 'sleep-hormonal-health', 'lifestyle', 'How quality sleep supports your hormonal balance.', 'Sleep plays a crucial role in hormonal regulation. During sleep, your body produces and regulates hormones including melatonin, cortisol, estrogen, and progesterone. Poor sleep can disrupt these hormones, potentially leading to irregular cycles, increased stress, and weight changes. Aim for 7-9 hours of quality sleep each night, maintain a consistent sleep schedule, and create a calming bedtime routine.', true),
  ('Hydration and Your Cycle', 'hydration-and-cycle', 'lifestyle', 'Why staying hydrated matters for menstrual health.', 'Proper hydration is essential during your menstrual cycle. Water helps reduce bloating, ease cramps, and support overall cellular function. During menstruation, your body loses fluids, making it even more important to drink enough water. Aim for at least 2 liters per day, and consider increasing intake during your period. Herbal teas and water-rich foods also count toward your daily intake.', true),
  ('Anti-Inflammatory Foods for Hormonal Balance', 'anti-inflammatory-foods', 'nutrition', 'Discover foods that support hormonal wellness.', 'An anti-inflammatory diet can significantly support hormonal balance. Include foods rich in omega-3 fatty acids (salmon, walnuts, flaxseeds), colorful vegetables and fruits (berries, leafy greens, turmeric), whole grains, and lean proteins. Limit processed foods, refined sugars, and excessive caffeine. These dietary changes can help manage PCOS symptoms and support overall menstrual health.', true),
  ('Managing Stress for Better Cycles', 'stress-management', 'lifestyle', 'Simple stress management techniques for hormonal wellness.', 'Chronic stress elevates cortisol levels, which can disrupt your menstrual cycle and worsen PCOS symptoms. Effective stress management techniques include deep breathing exercises, meditation, gentle yoga, walking in nature, journaling, and setting boundaries. Even 10 minutes of daily mindfulness can make a meaningful difference in your hormonal health.', true);

-- Seed recommendations
INSERT INTO public.recommendations (category, title, description, recommendation_type, target_group) VALUES
  ('nutrition', 'Start Your Day with Warm Lemon Water', 'Begin each morning with warm lemon water to support digestion and hydration.', 'daily_habit', 'all'),
  ('nutrition', 'Include Iron-Rich Foods During Periods', 'During menstruation, eat spinach, lentils, and red meat to replenish iron levels.', 'period_specific', 'all'),
  ('exercise', 'Gentle Yoga for Cramp Relief', 'Try child''s pose, cat-cow, and supine twist to ease menstrual cramps naturally.', 'symptom_relief', 'all'),
  ('exercise', 'Walk 30 Minutes Daily', 'Regular walking improves circulation, reduces stress, and supports hormonal balance.', 'daily_habit', 'all'),
  ('hydration', 'Track Your Water Intake', 'Aim for 2-3 liters of water daily. Increase during menstruation and exercise.', 'daily_habit', 'all'),
  ('sleep', 'Maintain a Consistent Sleep Schedule', 'Go to bed and wake up at the same time daily to support your circadian rhythm.', 'daily_habit', 'all'),
  ('self_care', 'Use a Warm Compress for Cramps', 'Apply a warm compress to your lower abdomen for 15-20 minutes to ease cramps.', 'symptom_relief', 'all'),
  ('stress', 'Practice 5-Minute Deep Breathing', 'Inhale for 4 counts, hold for 4, exhale for 6. Repeat 5 times when feeling stressed.', 'daily_habit', 'all'),
  ('nutrition', 'Anti-Inflammatory Meal Prep', 'Prepare meals with turmeric, ginger, leafy greens, and omega-3 rich foods weekly.', 'pcos_support', 'pcos_support'),
  ('exercise', 'Strength Training for PCOS', 'Light resistance exercises 3 times a week can improve insulin sensitivity.', 'pcos_support', 'pcos_support'),
  ('lifestyle', 'Limit Processed Sugar Intake', 'Reducing refined sugars can help manage insulin levels and support hormonal balance.', 'pcos_support', 'pcos_support'),
  ('self_care', 'Evening Self-Care Ritual', 'Wind down with herbal tea, gentle stretching, and screen-free time before bed.', 'daily_habit', 'all');
