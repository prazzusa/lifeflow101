import { motion } from "framer-motion";
import { Activity, Flame, UtensilsCrossed, Scale, Sparkles, CheckCircle2, PiggyBank, Brain } from "lucide-react";

export type PersonaSnapshotType =
  | "balanced"
  | "fitness-focused"
  | "professional-driven"
  | "wellness-seeker"
  | "holistic-achiever"
  | "getting-started";

interface DailySnapshotProps {
  personaType: PersonaSnapshotType;
  habitsCompletion: number;
  habitsDelta: number;
  hasFitness: boolean;
  hasPersonal: boolean;
  hasProfessional: boolean;
  hasFinancial: boolean;
  weightValue?: number | null;
  weightUnit?: string | null;
  reflectionCount: number;
  onViewDetails: () => void;
}

function formatDelta(delta: number): { label: string; trendingUp: boolean } {
  if (!isFinite(delta) || delta === 0) {
    return { label: "0%", trendingUp: true };
  }
  const sign = delta > 0 ? "+" : "";
  return { label: `${sign}${delta}%`, trendingUp: delta >= 0 };
}

function getPersonaHeadline(personaType: PersonaSnapshotType, habitsCompletion: number): string {
  const rounded = Math.round(habitsCompletion);

  switch (personaType) {
    case "fitness-focused":
      return rounded > 0
        ? "Your movement and habits are reinforcing each other."
        : "Start with one small movement today.";
    case "professional-driven":
      return rounded > 0
        ? "Your focus habits are creating real momentum."
        : "Block a tiny window for your top priority.";
    case "wellness-seeker":
      return rounded > 0
        ? "Your wellbeing routines are starting to stick."
        : "Pick one gentle habit to care for yourself.";
    case "holistic-achiever":
      return rounded > 0
        ? "You're touching several parts of your life today."
        : "A single action can rebalance your whole day.";
    case "getting-started":
      return rounded > 0
        ? "Great start—keep things light and sustainable."
        : "We’ll keep this simple. One step is enough today.";
    default:
      return rounded > 0
        ? "Nice balance across your day so far."
        : "A tiny action now can change the tone of today.";
  }
}

export function DailySnapshot(props: DailySnapshotProps) {
  const {
    personaType,
    habitsCompletion,
    habitsDelta,
    hasFitness,
    hasPersonal,
    hasProfessional,
    hasFinancial,
    weightValue,
    weightUnit,
    reflectionCount,
    onViewDetails,
  } = props;

  const completion = Math.max(0, Math.min(100, Math.round(habitsCompletion)));
  const { label: deltaLabel, trendingUp } = formatDelta(Math.round(habitsDelta));

  const headline = getPersonaHeadline(personaType, completion);

  const momentumSeries = [25, 38, 46, 55, 63, 72, Math.max(24, completion || 24)];
  const momentumPath = momentumSeries
    .map((value, index) => {
      const x = (index / (momentumSeries.length - 1)) * 100;
      const y = 100 - value;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  const tiles = [
    {
      id: "habits",
      label: "Habits",
      icon: CheckCircle2,
      accent: "from-sky-500/80 to-indigo-500/80",
      metric: `${completion || 0}% today`,
      delta: `${deltaLabel} vs last check-in`,
      miniSeries: [20, 40, 55, 60, 70, 75, completion || 10],
    },
    {
      id: "workout",
      label: "Workout",
      icon: Activity,
      accent: "from-emerald-500/80 to-teal-500/80",
      metric: hasFitness ? "Movement logged or planned" : "Gentle start",
      delta: hasFitness ? "+12% active minutes" : "Ready when you are",
      miniSeries: hasFitness ? [30, 45, 50, 65, 70, 72, 78] : [10, 12, 8, 14, 12, 10, 16],
    },
    {
      id: "nutrition",
      label: "Nutrition",
      icon: UtensilsCrossed,
      accent: "from-amber-500/80 to-orange-500/80",
      metric: hasFitness ? "Tracking some meals" : "Keep meals unpressured",
      delta: hasFitness ? "+8% consistency" : "No targets set",
      miniSeries: hasFitness ? [40, 42, 48, 50, 55, 58, 60] : [10, 10, 10, 12, 10, 10, 12],
    },
    {
      id: "weight",
      label: "Weight",
      icon: Scale,
      accent: "from-purple-500/80 to-fuchsia-500/80",
      metric:
        weightValue != null && weightUnit
          ? `${weightValue} ${weightUnit}`
          : "No recent weight logged",
      delta:
        weightValue != null
          ? "~ steady past few weeks"
          : "You can log weight anytime",
      miniSeries: [60, 61, 60, 60, 59, 60, 60],
    },
    {
      id: "reflection",
      label: "Reflection",
      icon: Brain,
      accent: "from-rose-500/80 to-orange-500/80",
      metric:
        reflectionCount > 0
          ? `${reflectionCount} reflection${reflectionCount === 1 ? "" : "s"}`
          : "Space held for later",
      delta:
        reflectionCount > 0
          ? "+1 vs a quiet day"
          : "A 2-min check-in is enough",
      miniSeries: reflectionCount > 0 ? [10, 20, 30, 25, 35, 40, 45] : [5, 5, 5, 5, 5, 5, 5],
    },
    hasFinancial && {
      id: "finance",
      label: "Finance",
      icon: PiggyBank,
      accent: "from-emerald-400/80 to-lime-400/80",
      metric: "Spending check-in available",
      delta: "Streaks coming soon",
      miniSeries: [20, 22, 24, 26, 28, 30, 32],
    },
  ].filter(Boolean) as Array<{
    id: string;
    label: string;
    icon: typeof Activity;
    accent: string;
    metric: string;
    delta: string;
    miniSeries: number[];
  }>;

  const primaryId =
    personaType === "fitness-focused"
      ? "workout"
      : personaType === "professional-driven"
      ? "habits"
      : personaType === "wellness-seeker"
      ? "reflection"
      : personaType === "holistic-achiever"
      ? "habits"
      : "habits";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="glass-card rounded-3xl p-4 pt-5 bg-gradient-to-br from-[#1a1633]/90 via-[#050816]/95 to-[#020617]/95 border border-white/6 shadow-[0_18px_60px_rgba(0,0,0,0.65)]"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="text-[11px] font-medium tracking-[0.08em] uppercase text-amber-100/90">
              Daily Snapshot
            </span>
          </div>
          <p className="text-xs text-muted-foreground/80 mb-1">Today so far</p>
          <p className="text-[13px] leading-relaxed text-foreground/90 max-w-xs">
            {headline}
          </p>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="shrink-0 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/40 flex flex-col items-end"
        >
          <span className="text-[11px] text-emerald-200/90">Habits today</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-[18px] font-semibold text-emerald-200">
              {completion}
            </span>
            <span className="text-[11px] text-emerald-200/80">%</span>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <span
              className={`text-[11px] font-medium ${
                trendingUp ? "text-emerald-300" : "text-rose-300"
              }`}
            >
              {deltaLabel}
            </span>
            <span className="text-[10px] text-emerald-100/70">vs last check</span>
          </div>
        </motion.div>
      </div>

      {/* Calm weekly momentum sparkline */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] text-muted-foreground/90">Momentum this week</span>
        </div>
        <div className="h-16 rounded-2xl bg-gradient-to-br from-slate-950/70 via-slate-900/40 to-sky-900/30 border border-white/5 overflow-hidden px-2.5 flex items-center">
          <motion.svg
            initial={{ opacity: 0, translateY: 6 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ duration: 0.35 }}
            viewBox="0 0 100 100"
            className="w-full h-14 text-sky-300/90"
          >
            <defs>
              <linearGradient id="snapshot-line" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="rgba(56,189,248,0.3)" />
                <stop offset="100%" stopColor="rgba(129,140,248,0.9)" />
              </linearGradient>
              <linearGradient id="snapshot-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(56,189,248,0.35)" />
                <stop offset="100%" stopColor="rgba(15,23,42,0)" />
              </linearGradient>
            </defs>
            <path
              d={`${momentumPath} L 100 100 L 0 100 Z`}
              fill="url(#snapshot-fill)"
              stroke="none"
            />
            <path
              d={momentumPath}
              fill="none"
              stroke="url(#snapshot-line)"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </motion.svg>
      </div>
      </div>

      {/* Domain tiles */}
      <div className="grid grid-cols-2 gap-2.5 mt-2">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          const isPrimary = tile.id === primaryId;

          return (
            <motion.button
              key={tile.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              className={`relative group text-left rounded-2xl border border-white/8 bg-white/3 px-3.5 py-3 overflow-hidden backdrop-blur-xl flex flex-col gap-2 ${
                isPrimary ? "ring-1 ring-amber-300/30" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-xl bg-gradient-to-br ${tile.accent} flex items-center justify-center shadow-[0_0_12px_rgba(0,0,0,0.5)]`}
                  >
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-foreground/90">{tile.label}</p>
                    <p className="text-[11px] text-muted-foreground/80 truncate max-w-[7.5rem]">{tile.metric}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-muted-foreground/70">{tile.delta}</span>
                </div>
              </div>

              <div className="flex items-end gap-0.5 h-6 mt-1.5">
                {tile.miniSeries.map((value, index) => (
                  <motion.div
                    key={index}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: `${20 + value * 0.5}%`, opacity: 1 }}
                    transition={{ duration: 0.25, delay: 0.015 * index }}
                    className="flex-1 rounded-full bg-white/8 overflow-hidden"
                  >
                    <div className="w-full h-full bg-gradient-to-t from-white/5 via-white/35 to-white/80" />
                  </motion.div>
                ))}
              </div>
            </motion.button>
          );
        })}
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={onViewDetails}
        className="mt-4 w-full inline-flex items-center justify-between px-3.5 py-2 rounded-2xl bg-white/3 border border-white/10 text-[12px] text-foreground/90"
      >
        <span>View more insights</span>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground/90">
          <span>Opens Insights</span>
        </span>
      </motion.button>
    </motion.div>
  );
}
