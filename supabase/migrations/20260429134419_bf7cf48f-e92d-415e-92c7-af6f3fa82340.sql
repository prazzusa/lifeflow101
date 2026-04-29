
DROP POLICY IF EXISTS "Users can insert their own subscription" ON public.subscriptions;
DROP POLICY IF EXISTS "Users can update their own subscription" ON public.subscriptions;

CREATE OR REPLACE FUNCTION public.get_user_subscription_status(p_user_id uuid)
RETURNS TABLE(plan text, status text, billing_interval text, end_date timestamp with time zone)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT 
    plan,
    status,
    billing_interval,
    end_date
  FROM public.subscriptions
  WHERE user_id = p_user_id
    AND p_user_id = auth.uid()
  LIMIT 1;
$function$;

REVOKE EXECUTE ON FUNCTION public.get_user_subscription_status(uuid) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.get_user_subscription_status(uuid) TO authenticated;
