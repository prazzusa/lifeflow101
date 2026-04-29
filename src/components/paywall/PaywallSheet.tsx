import { useState } from "react";
import { Drawer } from "vaul";
import { motion } from "framer-motion";
import { Sparkles, Lock, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { FeatureKey, FEATURES } from "@/lib/featureGate";
import { Plan } from "@/hooks/usePlan";

interface PaywallSheetProps {
  open: boolean;
  onClose: () => void;
  feature?: FeatureKey;
  currentPlan: Plan;
}

const tierBenefits = {
  standard: [
    "Unlimited habits, goals & reminders",
    "USDA food search + custom foods",
    "Full exercise library + body composition",
    "Memory Lane, Morning Mindset, alcohol tracker",
    "30-day insight history & data export",
  ],
  premium: [
    "Everything in Standard",
    "Weekly AI digest & mood correlations",
    "Adaptive habit suggestions",
    "Voice reflections & micro-challenges",
    "Health integrations & advanced personalization",
    "Unlimited insight history",
  ],
};

export function PaywallSheet({ open, onClose, feature, currentPlan }: PaywallSheetProps) {
  const navigate = useNavigate();
  const meta = feature ? FEATURES[feature] : null;
  const requiredTier: Plan = meta?.plan ?? "premium";

  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 outline-none">
          <div className="bg-gradient-to-b from-[#0E1722] to-[#08131F] border-t border-white/10 rounded-t-3xl max-h-[88vh] overflow-y-auto">
            <div className="mx-auto w-12 h-1.5 bg-white/15 rounded-full mt-3 mb-2" />
            <div className="px-5 pb-8">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                    requiredTier === "premium"
                      ? "bg-amber-500/15 text-amber-300"
                      : "bg-teal-500/15 text-teal-300"
                  }`}>
                    {requiredTier === "premium" ? <Sparkles className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                  </div>
                  <div>
                    <Drawer.Title className="text-white font-semibold text-base">
                      {meta?.label ?? "Unlock more of GOALS360"}
                    </Drawer.Title>
                    <p className="text-white/50 text-xs">
                      Available on {requiredTier === "premium" ? "Premium" : "Standard"}
                    </p>
                  </div>
                </div>
                <button onClick={onClose} className="text-white/40 hover:text-white/70 p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {meta?.blurb && (
                <p className="text-white/70 text-sm leading-relaxed mb-5">{meta.blurb}</p>
              )}

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 mb-3"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span className="text-white font-semibold text-sm">Premium</span>
                  </div>
                  <span className="text-white/80 text-xs">$6.99/mo</span>
                </div>
                <ul className="space-y-1.5 mb-3">
                  {tierBenefits.premium.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs text-white/75">
                      <Check className="w-3.5 h-3.5 text-amber-300 mt-0.5 flex-shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="rounded-2xl border border-teal-500/20 bg-teal-500/5 p-4 mb-5"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-teal-300" />
                    <span className="text-white font-semibold text-sm">Standard</span>
                  </div>
                  <span className="text-white/80 text-xs">$3.99/mo</span>
                </div>
                <ul className="space-y-1.5">
                  {tierBenefits.standard.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs text-white/75">
                      <Check className="w-3.5 h-3.5 text-teal-300 mt-0.5 flex-shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              <button
                onClick={() => {
                  onClose();
                  navigate("/upgrade");
                }}
                className="w-full rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 text-[#0B1320] font-semibold py-3.5 text-sm active:scale-[0.97] transition-transform"
              >
                See plans & pricing
              </button>
              <p className="text-center text-white/40 text-[11px] mt-3">
                You're on the {currentPlan === "free" ? "Free plan" : `${currentPlan} plan`} · Cancel anytime
              </p>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

// Convenience hook for triggering the sheet from anywhere
export function usePaywall() {
  const [open, setOpen] = useState(false);
  const [feature, setFeature] = useState<FeatureKey | undefined>();

  const trigger = (f?: FeatureKey) => {
    setFeature(f);
    setOpen(true);
  };

  return { open, feature, trigger, close: () => setOpen(false) };
}
