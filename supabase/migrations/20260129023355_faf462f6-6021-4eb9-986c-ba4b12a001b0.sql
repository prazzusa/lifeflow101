-- Drop the existing check constraint
ALTER TABLE public.reflections DROP CONSTRAINT IF EXISTS reflections_period_check;

-- Add the updated check constraint that includes 'morning'
ALTER TABLE public.reflections ADD CONSTRAINT reflections_period_check 
CHECK (period IN ('daily', 'weekly', 'monthly', 'morning'));