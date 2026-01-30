-- Drop and recreate the user_subscription_status view with proper RLS
-- First drop the existing view
DROP VIEW IF EXISTS public.user_subscription_status;

-- Create the view with security_invoker = true so RLS applies
CREATE VIEW public.user_subscription_status 
WITH (security_invoker = true)
AS
SELECT 
  id,
  user_id,
  plan,
  status,
  billing_interval,
  start_date,
  end_date,
  renewal_date,
  price_monthly,
  price_annual,
  created_at,
  updated_at
FROM public.subscriptions;

-- Grant select to authenticated users (RLS from subscriptions table will apply)
GRANT SELECT ON public.user_subscription_status TO authenticated;

-- Add UPDATE and DELETE policies for narratives table
CREATE POLICY "Users can update their own narratives"
ON public.narratives
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own narratives"
ON public.narratives
FOR DELETE
USING (auth.uid() = user_id);

-- Add UPDATE and DELETE policies for habit_events table
CREATE POLICY "Users can update their own habit events"
ON public.habit_events
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own habit events"
ON public.habit_events
FOR DELETE
USING (auth.uid() = user_id);

-- Add UPDATE policy for favorite_foods table
CREATE POLICY "Users can update their own favorite foods"
ON public.favorite_foods
FOR UPDATE
USING (auth.uid() = user_id);

-- Add UPDATE and DELETE policies for user_badges table
CREATE POLICY "Users can update their own badges"
ON public.user_badges
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own badges"
ON public.user_badges
FOR DELETE
USING (auth.uid() = user_id);

-- Add DELETE policy for virtual_pets table
CREATE POLICY "Users can delete their own pet"
ON public.virtual_pets
FOR DELETE
USING (auth.uid() = user_id);

-- Add DELETE policy for profiles table (for GDPR compliance)
CREATE POLICY "Users can delete their own profile"
ON public.profiles
FOR DELETE
USING (auth.uid() = user_id);

-- Add DELETE policy for user_settings table
CREATE POLICY "Users can delete their own settings"
ON public.user_settings
FOR DELETE
USING (auth.uid() = user_id);

-- Add DELETE policy for micro_challenge_participation table
CREATE POLICY "Users can delete their own participation"
ON public.micro_challenge_participation
FOR DELETE
USING (auth.uid() = user_id);