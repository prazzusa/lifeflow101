import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { usePlan } from "@/hooks/usePlan";

const DISMISS_KEY_BASE = "goals360_trial_banner_dismissed";

export function TrialBanner() {
  const navigate = useNavigate();
  const { plan, isTrialing, trialDaysLeft, isAuthenticated, isLoading } = usePlan();
  const [dismissedToday, setDismissedToday] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const stored = localStorage.getItem(DISMISS_KEY_BASE);
    if (stored === today) setDismissedToday(true);
  }, []);

  if (isLoading || !isAuthenticated || !isTrialing || dismissedToday) return null;

  const urgent = trialDaysLeft <= 2;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className="px-4 pt-2"
      >
        <div
          className={`rounded-2xl border px-3 py-2 flex items-center gap-2 ${
            urgent
              ? "border-amber-500/40 bg-amber-500/10"
              : "border-white/10 bg-white/5"
          }`}
        >
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
            urgent ? "bg-amber-500/20 text-amber-200" : "bg-white/10 text-white/70"
          }`}>
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <button
            onClick={() => navigate("/upgrade")}
            className="flex-1 text-left active:opacity-70"
          >
            <p className="text-white text-xs font-semibold leading-tight">
              Premium trial · {trialDaysLeft} day{trialDaysLeft === 1 ? "" : "s"} left
            </p>
            <p className="text-white/55 text-[10px] leading-tight">
              {urgent ? "Choose a plan to keep AI insights" : "Tap to see plans"}
            </p>
          </button>
          <button
            onClick={() => navigate("/upgrade")}
            className="text-white/60 active:opacity-70"
            aria-label="View plans"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              const today = new Date().toISOString().split("T")[0];
              localStorage.setItem(DISMISS_KEY_BASE, today);
              setDismissedToday(true);
            }}
            className="text-white/40 active:opacity-70 ml-1"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
