-- Create subscriptions table for managing user plans
CREATE TABLE public.subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free_trial',
  price_monthly NUMERIC DEFAULT 0,
  price_annual NUMERIC DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'trialing',
  start_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  end_date TIMESTAMP WITH TIME ZONE,
  renewal_date TIMESTAMP WITH TIME ZONE,
  payment_provider_id TEXT,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  billing_interval TEXT DEFAULT 'monthly',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own subscription" 
ON public.subscriptions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscription" 
ON public.subscriptions FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscription" 
ON public.subscriptions FOR UPDATE 
USING (auth.uid() = user_id);

-- Timestamp trigger
CREATE TRIGGER update_subscriptions_updated_at
BEFORE UPDATE ON public.subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add subscription fields to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'free_trial',
ADD COLUMN IF NOT EXISTS trial_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
ADD COLUMN IF NOT EXISTS location_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS location JSONB,
ADD COLUMN IF NOT EXISTS theme_mode TEXT,
ADD COLUMN IF NOT EXISTS accent_color TEXT,
ADD COLUMN IF NOT EXISTS ai_tone TEXT,
ADD COLUMN IF NOT EXISTS focus_mode_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS health_integration_enabled BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS nutrition_integration_enabled BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS persona_override TEXT;

-- Create virtual_pets table
CREATE TABLE public.virtual_pets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  pet_type TEXT NOT NULL DEFAULT 'cat',
  pet_name TEXT,
  health INTEGER NOT NULL DEFAULT 70,
  happiness INTEGER NOT NULL DEFAULT 70,
  experience INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.virtual_pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own pet" 
ON public.virtual_pets FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own pet" 
ON public.virtual_pets FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pet" 
ON public.virtual_pets FOR UPDATE 
USING (auth.uid() = user_id);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  type TEXT NOT NULL DEFAULT 'info',
  read BOOLEAN NOT NULL DEFAULT false,
  archived BOOLEAN NOT NULL DEFAULT false,
  action_url TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications" 
ON public.notifications FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own notifications" 
ON public.notifications FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" 
ON public.notifications FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications" 
ON public.notifications FOR DELETE 
USING (auth.uid() = user_id);

-- Create imported_activities table for health data imports
CREATE TABLE public.imported_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  activity_type TEXT NOT NULL,
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  value NUMERIC,
  unit TEXT,
  source TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.imported_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own imported activities" 
ON public.imported_activities FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own imported activities" 
ON public.imported_activities FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own imported activities" 
ON public.imported_activities FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own imported activities" 
ON public.imported_activities FOR DELETE 
USING (auth.uid() = user_id);

-- Create micro_challenge_participation table
CREATE TABLE public.micro_challenge_participation (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  notification_id UUID,
  challenge_id UUID,
  status TEXT NOT NULL DEFAULT 'pending',
  responded_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.micro_challenge_participation ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own participation" 
ON public.micro_challenge_participation FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own participation" 
ON public.micro_challenge_participation FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own participation" 
ON public.micro_challenge_participation FOR UPDATE 
USING (auth.uid() = user_id);

-- Create habit_events table for logging habit completion context
CREATE TABLE public.habit_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  habit_id UUID,
  habit_title TEXT NOT NULL,
  event_date DATE NOT NULL DEFAULT CURRENT_DATE,
  event_time TIME,
  weekday TEXT,
  time_of_day TEXT,
  event_type TEXT NOT NULL DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.habit_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own habit events" 
ON public.habit_events FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own habit events" 
ON public.habit_events FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create user_badges table for storing earned badges
CREATE TABLE public.user_badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  badge_id UUID,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own badges" 
ON public.user_badges FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own badges" 
ON public.user_badges FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create badges table
CREATE TABLE public.badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  category TEXT,
  requirement_type TEXT,
  requirement_value INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view badges" 
ON public.badges FOR SELECT 
USING (true);

-- Create narratives table for AI-generated monthly stories
CREATE TABLE public.narratives (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  narrative_month DATE NOT NULL,
  narrative_type TEXT NOT NULL DEFAULT 'story',
  content TEXT NOT NULL,
  mood_summary JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.narratives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own narratives" 
ON public.narratives FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own narratives" 
ON public.narratives FOR INSERT 
WITH CHECK (auth.uid() = user_id);