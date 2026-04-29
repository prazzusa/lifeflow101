import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Plan = "free" | "standard" | "premium";

export interface PlanState {
  plan: Plan;
  isTrialing: boolean;
  trialDaysLeft: number;
  isLoading: boolean;
  isAuthenticated: boolean;
  refresh: () => void;
}

const TRIAL_DAYS = 7;

const planRank: Record<Plan, number> = { free: 0, standard: 1, premium: 2 };

export function planMeets(current: Plan, required: Plan) {
  return planRank[current] >= planRank[required];
}

export function usePlan(): PlanState {
  const [plan, setPlan] = useState<Plan>("free");
  const [isTrialing, setIsTrialing] = useState(false);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const resolve = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (cancelled) return;

      if (!session?.user) {
        setIsAuthenticated(false);
        setPlan("free");
        setIsTrialing(false);
        setTrialDaysLeft(0);
        setIsLoading(false);
        return;
      }
      setIsAuthenticated(true);

      // 1. Try authoritative subscription row
      const { data: sub } = await supabase
        .from("subscriptions")
        .select("plan, status, end_date, billing_interval")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      // 2. Fall back to profiles trial info
      const { data: profile } = await supabase
        .from("profiles")
        .select("trial_start, subscription_status")
        .eq("user_id", session.user.id)
        .maybeSingle();

      const now = Date.now();
      const trialStart = profile?.trial_start ? new Date(profile.trial_start).getTime() : null;
      const trialEnd = trialStart ? trialStart + TRIAL_DAYS * 86400_000 : null;
      const trialActive = !!(trialEnd && trialEnd > now);
      const daysLeft = trialEnd ? Math.max(0, Math.ceil((trialEnd - now) / 86400_000)) : 0;

      let resolvedPlan: Plan = "free";
      let trialing = false;

      if (sub?.status === "active" && (sub.plan === "standard" || sub.plan === "premium")) {
        resolvedPlan = sub.plan as Plan;
      } else if (trialActive) {
        resolvedPlan = "premium"; // trial unlocks everything
        trialing = true;
      } else {
        resolvedPlan = "free";
      }

      if (cancelled) return;
      setPlan(resolvedPlan);
      setIsTrialing(trialing);
      setTrialDaysLeft(daysLeft);
      setIsLoading(false);
    };

    resolve();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      resolve();
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [tick]);

  return {
    plan,
    isTrialing,
    trialDaysLeft,
    isLoading,
    isAuthenticated,
    refresh: () => setTick((t) => t + 1),
  };
}
