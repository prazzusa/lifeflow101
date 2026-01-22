-- Add period and tags columns to reflections table
ALTER TABLE public.reflections 
ADD COLUMN IF NOT EXISTS period text NOT NULL DEFAULT 'daily',
ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';

-- Add constraint for valid periods
ALTER TABLE public.reflections 
ADD CONSTRAINT reflections_period_check 
CHECK (period IN ('daily', 'weekly', 'monthly'));