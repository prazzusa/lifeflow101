-- Add missing columns used by the app's Journal goals UI
ALTER TABLE public.goals
  ADD COLUMN IF NOT EXISTS goal_type TEXT,
  ADD COLUMN IF NOT EXISTS completed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- Ensure target_value can be omitted by the client (defaults to 1)
ALTER TABLE public.goals
  ALTER COLUMN target_value SET DEFAULT 1;

-- Backfill completion flags for any existing completed rows
UPDATE public.goals
SET completed = true,
    completed_at = COALESCE(completed_at, now())
WHERE status = 'completed';
