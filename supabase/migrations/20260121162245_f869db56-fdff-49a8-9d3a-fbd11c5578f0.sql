-- Add missing status column to goals
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';

-- Create integration_tokens table for health provider tokens
CREATE TABLE public.integration_tokens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  provider TEXT NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.integration_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own tokens" 
ON public.integration_tokens FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tokens" 
ON public.integration_tokens FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tokens" 
ON public.integration_tokens FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tokens" 
ON public.integration_tokens FOR DELETE 
USING (auth.uid() = user_id);

CREATE TRIGGER update_integration_tokens_updated_at
BEFORE UPDATE ON public.integration_tokens
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add foreign key from user_badges to badges
ALTER TABLE public.user_badges
ADD CONSTRAINT user_badges_badge_id_fkey
FOREIGN KEY (badge_id) REFERENCES public.badges(id);

-- Add parent_goal_id and adjustment columns to goals
ALTER TABLE public.goals 
ADD COLUMN IF NOT EXISTS parent_goal_id UUID REFERENCES public.goals(id),
ADD COLUMN IF NOT EXISTS adjusted_target_value NUMERIC,
ADD COLUMN IF NOT EXISTS adjustment_reason TEXT;