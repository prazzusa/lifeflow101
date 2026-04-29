import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Check, Sparkles, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { usePlan, Plan } from "@/hooks/usePlan";

type Interval = "monthly" | "annual";

const tiers: Array<{
  id: Plan;
  name: string;
  monthly: number;
  annual: number;
  blurb: string;
  features: string[];
  accent: string;
  badgeBg: string;
}> = [
  {
    id: "free",
    name: "Free",
    monthly: 0,
    annual: 0,
    blurb: "The daily loop, on the house.",
    accent: "from-white/10 to-white/5 border-white/10",
    badgeBg: "bg-white/10 text-white/70",
    features: [
      "Daily check-in & mood tracking",
      "Up to 3 habits, goals & 5 reminders",
      "Manual food & workout logging",
      "Basic insights (last 7 days)",
      "Water tracking & streaks",
    ],
  },
  {
    id: "standard",
    name: "Standard",
    monthly: 3.99,
    annual: 2.99,
    blurb: "Remove the limits. Track everything.",
    accent: "from-teal-500/15 to-teal-500/5 border-teal-500/30",
    badgeBg: "bg-teal-500/20 text-teal-200",
    features: [
      "Unlimited habits, goals & reminders",
      "USDA food search + favorites",
      "Full exercise library (250+)",
      "Body composition & alcohol tracker",
      "30-day insights & data export",
      "Memory Lane & Morning Mindset",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    monthly: 6.99,
    annual: 5.99,
    blurb: "AI insights tuned to your week.",
    accent: "from-amber-500/15 to-amber-500/5 border-amber-500/30",
    badgeBg: "bg-amber-500/20 text-amber-200",
    features: [
      "Everything in Standard",
      "Weekly AI digest",
      "Mood correlations",
      "Adaptive habit suggestions",
      "Voice reflections",
      "Health integrations (Apple Health, etc.)",
      "Unlimited insight history",
    ],
  },
];

export default function UpgradePage() {
  const navigate = useNavigate();
  const { plan, isTrialing, trialDaysLeft } = usePlan();
  const [interval, setInterval] = useState<Interval>("annual");

  return (
    <MobileLayout>
      <div className="flex items-center gap-3 px-4 pt-4 pb-2">
        <button onClick={() => navigate(-1)} className="text-white/70 active:scale-95">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-white text-lg font-semibold">Plans</h1>
      </div>

      <MobileContent>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <div className="inline-flex w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-300 items-center justify-center mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-white text-xl font-semibold mb-1">Choose your pace</h2>
          <p className="text-white/60 text-sm max-w-xs mx-auto">
            {isTrialing
              ? `You're on a Premium trial · ${trialDaysLeft} day${trialDaysLeft === 1 ? "" : "s"} left`
              : "Start free. Upgrade whenever you're ready."}
          </p>
        </motion.div>

        {/* Interval toggle */}
        <div className="flex justify-center mb-5">
          <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
            {(["monthly", "annual"] as Interval[]).map((opt) => (
              <button
                key={opt}
                onClick={() => setInterval(opt)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                  interval === opt ? "bg-white text-[#0B1320]" : "text-white/60"
                }`}
              >
                {opt === "monthly" ? "Monthly" : "Annual · save 25%"}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {tiers.map((tier, idx) => {
            const price = interval === "monthly" ? tier.monthly : tier.annual;
            const isCurrent = plan === tier.id;
            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx }}
                className={`rounded-3xl border bg-gradient-to-b ${tier.accent} p-5`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white text-base font-semibold">{tier.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${tier.badgeBg}`}>
                      {tier.id === "premium" ? "Most loved" : tier.id === "standard" ? "Popular" : "Always free"}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-lg font-semibold leading-none">
                      {price === 0 ? "Free" : `$${price.toFixed(2)}`}
                    </div>
                    {price > 0 && (
                      <div className="text-white/50 text-[10px] mt-0.5">per month</div>
                    )}
                  </div>
                </div>
                <p className="text-white/60 text-xs mb-3">{tier.blurb}</p>
                <ul className="space-y-1.5 mb-4">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-white/80">
                      <Check className="w-3.5 h-3.5 text-emerald-300 mt-0.5 flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  disabled={isCurrent}
                  onClick={() => {
                    // Payment integration ships separately. For now, route to More.
                    navigate("/more");
                  }}
                  className={`w-full rounded-2xl py-3 text-sm font-semibold active:scale-[0.97] transition ${
                    isCurrent
                      ? "bg-white/10 text-white/50 cursor-not-allowed"
                      : tier.id === "premium"
                      ? "bg-gradient-to-r from-amber-500 to-amber-400 text-[#0B1320]"
                      : tier.id === "standard"
                      ? "bg-gradient-to-r from-teal-500 to-teal-400 text-[#0B1320]"
                      : "bg-white/10 text-white"
                  }`}
                >
                  {isCurrent ? "Your current plan" : tier.id === "free" ? "Stay on Free" : `Choose ${tier.name}`}
                </button>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-4 h-4 text-white/60" />
            <p className="text-white text-sm font-semibold">Calm by design</p>
          </div>
          <p className="text-white/60 text-xs leading-relaxed">
            No ads, no data selling, ever. Cancel anytime — your reflections stay yours and remain readable on Free.
          </p>
        </div>

        <p className="text-center text-white/40 text-[11px] mt-4 pb-6">
          Pricing in USD. Subscriptions auto-renew until cancelled.
        </p>
      </MobileContent>
    </MobileLayout>
  );
}
