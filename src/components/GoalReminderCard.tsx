import { motion } from "framer-motion";
import { AlertTriangle, TrendingUp, Wand2 } from "lucide-react";

interface GoalReminderCardProps {
  title: string;
  progressPercent: number;
  probability: number;
  status: "on_track" | "at_risk";
  suggestion?: string;
  onAdjust?: () => void;
}

export function GoalReminderCard({
  title,
  progressPercent,
  probability,
  status,
  suggestion,
  onAdjust,
}: GoalReminderCardProps) {
  const isAtRisk = status === "at_risk";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl p-4 border border-border/60 bg-card/60 backdrop-blur"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isAtRisk ? (
            <AlertTriangle className="w-4 h-4 text-destructive" />
          ) : (
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          )}
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded-full ${
            isAtRisk
              ? "bg-destructive/15 text-destructive"
              : "bg-emerald-500/15 text-emerald-400"
          }`}
        >
          {isAtRisk ? "At risk" : "On track"}
        </span>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{progressPercent}% complete</span>
        <span>{Math.round(probability)}% chance</span>
      </div>
      <div className="h-2 rounded-full bg-muted/60 mt-2 overflow-hidden">
        <div
          className={`h-full rounded-full ${
            isAtRisk ? "bg-destructive" : "bg-emerald-400"
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {suggestion && (
        <p className="text-xs text-muted-foreground mt-3">
          {suggestion}
        </p>
      )}

      {onAdjust && (
        <button
          onClick={onAdjust}
          className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-background/40 py-2 text-xs font-semibold text-foreground"
        >
          <Wand2 className="w-3.5 h-3.5" />
          Adjust goal plan
        </button>
      )}
    </motion.div>
  );
}
