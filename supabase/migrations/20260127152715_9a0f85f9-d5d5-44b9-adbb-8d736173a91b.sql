-- Create a secure view for subscription data that excludes sensitive Stripe identifiers
-- This view can be safely queried by authenticated clients

CREATE OR REPLACE VIEW public.user_subscription_status AS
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
  -- Intentionally excluding: stripe_customer_id, stripe_subscription_id, payment_provider_id
FROM public.subscriptions;

-- Enable RLS on the view
ALTER VIEW public.user_subscription_status SET (security_invoker = true);

-- Create policy for the view (inherits from base table RLS, but we make it explicit)
-- Note: Views with security_invoker = true use the calling user's permissions

-- Revoke direct SELECT on subscriptions table from authenticated users
-- This forces all client reads to go through the secure view or edge functions
REVOKE SELECT ON public.subscriptions FROM authenticated;

-- Grant SELECT on the secure view to authenticated users
GRANT SELECT ON public.user_subscription_status TO authenticated;

-- Keep full access for service role (used by edge functions)
GRANT ALL ON public.subscriptions TO service_role;

-- Add a comment explaining the security model
COMMENT ON VIEW public.user_subscription_status IS 'Secure view exposing subscription status without sensitive payment provider identifiers. Use this for client-side queries. Edge functions with service_role can access full subscriptions table.';