-- Notifications and user control center data

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'notification_type') THEN
    CREATE TYPE public.notification_type AS ENUM ('reminder', 'micro_challenge', 'weather_alert', 'insight');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pet_type') THEN
    CREATE TYPE public.pet_type AS ENUM ('plant', 'animal');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type public.notification_type NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  read BOOLEAN NOT NULL DEFAULT false,
  archived BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.micro_challenge_participation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_id UUID REFERENCES public.notifications(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  responded_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.virtual_pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pet_type public.pet_type NOT NULL DEFAULT 'plant',
  health INTEGER NOT NULL DEFAULT 70,
  mood TEXT,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now(),
  attributes JSONB
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.micro_challenge_participation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their notifications"
ON public.notifications FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their notifications"
ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their notifications"
ON public.notifications FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage challenge participation"
ON public.micro_challenge_participation FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view their virtual pet"
ON public.virtual_pets FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their virtual pet"
ON public.virtual_pets FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their virtual pet"
ON public.virtual_pets FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS notifications_user_id_idx ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS notifications_read_idx ON public.notifications(read);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS location_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS location JSONB,
  ADD COLUMN IF NOT EXISTS theme_mode TEXT,
  ADD COLUMN IF NOT EXISTS accent_color TEXT,
  ADD COLUMN IF NOT EXISTS ai_tone TEXT,
  ADD COLUMN IF NOT EXISTS focus_mode_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS health_integration_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS nutrition_integration_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS persona_override TEXT;
