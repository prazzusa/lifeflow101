import { Lock, Sparkles } from "lucide-react";
import { Plan } from "@/hooks/usePlan";

interface LockBadgeProps {
  plan: Plan;
  size?: "sm" | "md";
  className?: string;
}

export function LockBadge({ plan, size = "sm", className = "" }: LockBadgeProps) {
  if (plan === "free") return null;
  const isPremium = plan === "premium";
  const Icon = isPremium ? Sparkles : Lock;
  const label = isPremium ? "Premium" : "Standard";
  const colors = isPremium
    ? "bg-amber-500/15 text-amber-200 border-amber-500/30"
    : "bg-teal-500/15 text-teal-200 border-teal-500/30";
  const sizing = size === "md" ? "text-[11px] px-2 py-1" : "text-[10px] px-1.5 py-0.5";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border ${colors} ${sizing} font-semibold tracking-wide ${className}`}
    >
      <Icon className={size === "md" ? "w-3 h-3" : "w-2.5 h-2.5"} />
      {label}
    </span>
  );
}
