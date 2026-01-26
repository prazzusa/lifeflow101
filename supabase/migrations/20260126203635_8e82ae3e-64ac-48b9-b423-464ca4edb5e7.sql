-- Create user_settings table for app preferences (replaces localStorage settings)
CREATE TABLE public.user_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  theme TEXT DEFAULT 'dark',
  language TEXT DEFAULT 'en',
  text_size TEXT DEFAULT 'medium',
  high_contrast BOOLEAN DEFAULT false,
  default_tab TEXT DEFAULT 'today',
  haptics BOOLEAN DEFAULT true,
  sounds BOOLEAN DEFAULT true,
  health_integrations BOOLEAN DEFAULT true,
  apple_health_connected BOOLEAN DEFAULT false,
  notification_habits BOOLEAN DEFAULT true,
  notification_workouts BOOLEAN DEFAULT true,
  notification_reflections BOOLEAN DEFAULT true,
  notification_tips BOOLEAN DEFAULT true,
  notification_intensity TEXT DEFAULT 'balanced',
  custom_exercises TEXT[] DEFAULT '{}',
  alcohol_gender TEXT DEFAULT 'male',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT user_settings_user_id_key UNIQUE (user_id)
);

-- Enable RLS
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own settings"
  ON public.user_settings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own settings"
  ON public.user_settings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings"
  ON public.user_settings FOR UPDATE
  USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_user_settings_updated_at
  BEFORE UPDATE ON public.user_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create alcohol_logs table (replaces localStorage alcohol_logs)
CREATE TABLE public.alcohol_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  drinks INTEGER NOT NULL DEFAULT 1,
  drink_type TEXT NOT NULL DEFAULT 'beer',
  note TEXT,
  consumed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.alcohol_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own alcohol logs"
  ON public.alcohol_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own alcohol logs"
  ON public.alcohol_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own alcohol logs"
  ON public.alcohol_logs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own alcohol logs"
  ON public.alcohol_logs FOR DELETE
  USING (auth.uid() = user_id);