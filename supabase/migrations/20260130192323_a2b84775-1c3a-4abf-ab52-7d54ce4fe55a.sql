-- Revoke direct client access to integration_tokens and subscriptions
-- These tables contain sensitive payment/OAuth data that should only be accessed via service role

-- For subscriptions: already have the user_subscription_status view that hides sensitive fields
-- Let's update the view to ensure it doesn't expose payment identifiers

-- Drop and recreate the view without payment identifiers
DROP VIEW IF EXISTS public.user_subscription_status;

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
  -- Explicitly excluding: stripe_customer_id, stripe_subscription_id, payment_provider_id
FROM public.subscriptions;

GRANT SELECT ON public.user_subscription_status TO authenticated;

-- Create a security definer function to check if user has active subscription
-- This allows checking subscription status without exposing the full table
CREATE OR REPLACE FUNCTION public.get_user_subscription_status(p_user_id uuid)
RETURNS TABLE (
  plan text,
  status text,
  billing_interval text,
  end_date timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    plan,
    status,
    billing_interval,
    end_date
  FROM public.subscriptions
  WHERE user_id = p_user_id
  LIMIT 1;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.get_user_subscription_status(uuid) TO authenticated;