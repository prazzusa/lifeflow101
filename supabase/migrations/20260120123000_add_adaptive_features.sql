-- Adaptive suggestions, badges, narratives, integrations, and goals

-- Enums
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'suggestion_source_model') THEN
    CREATE TYPE public.suggestion_source_model AS ENUM ('rule-based', 'ml', 'llm', 'persona');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'habit_event_type') THEN
    CREATE TYPE public.habit_event_type AS ENUM ('completed', 'missed');
  END IF;
END $$;

-- Habit suggestions generated for users
CREATE TABLE IF NOT EXISTS public.habit_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  suggestion JSONB NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted BOOLEAN NOT NULL DEFAULT false,
  source_model public.suggestion_source_model NOT NULL DEFAULT 'rule-based',
  weight NUMERIC NOT NULL DEFAULT 1
);

-- Badge definitions
CREATE TABLE IF NOT EXISTS public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  category TEXT,
  criteria JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User badges earned
CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  metadata JSONB,
  UNIQUE (user_id, badge_id)
);

-- Monthly narratives / affirmations
CREATE TABLE IF NOT EXISTS public.narratives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  narrative_month DATE,
  content TEXT NOT NULL,
  narrative_type TEXT NOT NULL DEFAULT 'story',
  persona TEXT,
  mood_summary JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- OAuth tokens for integrations
CREATE TABLE IF NOT EXISTS public.integration_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expires_at TIMESTAMPTZ,
  token_type TEXT,
  scope TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, provider)
);

-- Imported activity data (steps, workouts, weight)
CREATE TABLE IF NOT EXISTS public.imported_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  activity_date DATE NOT NULL,
  activity_type TEXT NOT NULL,
  value NUMERIC NOT NULL,
  unit TEXT,
  workout_id UUID REFERENCES public.workouts(id) ON DELETE SET NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Goals with adaptive adjustments
CREATE TABLE IF NOT EXISTS public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  target_value NUMERIC NOT NULL,
  current_value NUMERIC NOT NULL DEFAULT 0,
  unit TEXT,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'active',
  parent_goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
  adjusted_target_value NUMERIC,
  adjustment_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habit events for contextual completion/miss tracking
CREATE TABLE IF NOT EXISTS public.habit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  habit_id UUID REFERENCES public.habits(id) ON DELETE SET NULL,
  habit_title TEXT,
  event_date DATE NOT NULL,
  event_time TIME NOT NULL,
  weekday TEXT NOT NULL,
  time_of_day TEXT NOT NULL,
  event_type public.habit_event_type NOT NULL,
  mood TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.habit_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.narratives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.imported_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_events ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their habit suggestions"
ON public.habit_suggestions
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their habit suggestions"
ON public.habit_suggestions
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their habit suggestions"
ON public.habit_suggestions
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view badges"
ON public.badges
FOR SELECT USING (true);

CREATE POLICY "Users can view their badges"
ON public.user_badges
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their badges"
ON public.user_badges
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their narratives"
ON public.narratives
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their narratives"
ON public.narratives
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their integration tokens"
ON public.integration_tokens
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their integration tokens"
ON public.integration_tokens
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their integration tokens"
ON public.integration_tokens
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their integration tokens"
ON public.integration_tokens
FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their imported activities"
ON public.imported_activities
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their imported activities"
ON public.imported_activities
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their goals"
ON public.goals
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their goals"
ON public.goals
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their goals"
ON public.goals
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their habit events"
ON public.habit_events
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their habit events"
ON public.habit_events
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_integration_tokens_updated_at
BEFORE UPDATE ON public.integration_tokens
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_goals_updated_at
BEFORE UPDATE ON public.goals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes
CREATE INDEX IF NOT EXISTS habit_suggestions_user_id_idx ON public.habit_suggestions(user_id);
CREATE INDEX IF NOT EXISTS user_badges_user_id_idx ON public.user_badges(user_id);
CREATE INDEX IF NOT EXISTS narratives_user_id_idx ON public.narratives(user_id);
CREATE INDEX IF NOT EXISTS integration_tokens_user_id_idx ON public.integration_tokens(user_id);
CREATE INDEX IF NOT EXISTS imported_activities_user_id_idx ON public.imported_activities(user_id);
CREATE INDEX IF NOT EXISTS goals_user_id_idx ON public.goals(user_id);
CREATE INDEX IF NOT EXISTS habit_events_user_id_idx ON public.habit_events(user_id);

-- Seed a few default badges (safe upsert)
INSERT INTO public.badges (slug, name, description, icon, category, criteria)
VALUES
  ('streak-7', '7-day streak', 'Complete habits 7 days in a row', '🔥', 'streaks', '{"type":"streak","days":7}'),
  ('workouts-5', '5 workouts in a week', 'Log 5 workouts in 7 days', '💪', 'fitness', '{"type":"workouts","count":5,"window_days":7}'),
  ('habits-10', '10 habits completed', 'Complete 10 habits', '✅', 'habits', '{"type":"habits","count":10}')
ON CONFLICT (slug) DO NOTHING;
