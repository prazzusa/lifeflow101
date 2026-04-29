import { ReactNode, useState } from "react";
import { Lock, Sparkles } from "lucide-react";
import { usePlan } from "@/hooks/usePlan";
import { canUse, FeatureKey, FEATURES } from "@/lib/featureGate";
import { PaywallSheet } from "./PaywallSheet";

interface LockedProps {
  feature: FeatureKey;
  children: ReactNode;
  /** If true, renders nothing when locked instead of a blurred preview. */
  hideWhenLocked?: boolean;
  /** Custom locked-state preview. Falls back to a frosted overlay. */
  fallback?: ReactNode;
}

export function Locked({ feature, children, hideWhenLocked, fallback }: LockedProps) {
  const { plan, isLoading } = usePlan();
  const [paywallOpen, setPaywallOpen] = useState(false);

  if (isLoading) return <>{children}</>;
  if (canUse(plan, feature)) return <>{children}</>;
  if (hideWhenLocked) return null;

  const meta = FEATURES[feature];
  const isPremium = meta.plan === "premium";

  return (
    <>
      <button
        type="button"
        onClick={() => setPaywallOpen(true)}
        className="relative block w-full text-left group"
      >
        <div className="pointer-events-none select-none blur-[6px] opacity-60">
          {fallback ?? children}
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-2xl border border-white/15 bg-black/50 backdrop-blur-md px-4 py-3 flex items-center gap-2.5 shadow-2xl group-active:scale-[0.97] transition-transform">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              isPremium ? "bg-amber-500/20 text-amber-300" : "bg-teal-500/20 text-teal-300"
            }`}>
              {isPremium ? <Sparkles className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </div>
            <div>
              <p className="text-white text-xs font-semibold leading-tight">{meta.label}</p>
              <p className="text-white/60 text-[10px] leading-tight">
                Tap to unlock with {isPremium ? "Premium" : "Standard"}
              </p>
            </div>
          </div>
        </div>
      </button>
      <PaywallSheet
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        feature={feature}
        currentPlan={plan}
      />
    </>
  );
}
