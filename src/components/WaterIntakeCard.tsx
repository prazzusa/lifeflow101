import { Droplets } from "lucide-react";
import { useDailyWaterTotal } from "@/hooks/useWaterLogs";
import { Progress } from "@/components/ui/progress";

const DAILY_GOAL_ML = 2500; // 2.5 liters default goal

interface WaterIntakeCardProps {
  onLogWater?: () => void;
}

export function WaterIntakeCard({ onLogWater }: WaterIntakeCardProps) {
  const { data: totalMl = 0, isLoading } = useDailyWaterTotal();

  const percentage = Math.min((totalMl / DAILY_GOAL_ML) * 100, 100);
  const glasses = Math.floor(totalMl / 250);
  const liters = (totalMl / 1000).toFixed(1);

  return (
    <button
      onClick={onLogWater}
      className="glass-card p-4 rounded-2xl w-full text-left transition-all active:scale-[0.98]"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-sky-500/20 flex items-center justify-center">
            <Droplets className="w-4 h-4 text-sky-400" />
          </div>
          <span className="text-caption font-medium">Water Intake</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {glasses} {glasses === 1 ? "glass" : "glasses"}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-end justify-between">
          <span className="text-2xl font-bold text-sky-400">{liters}L</span>
          <span className="text-xs text-muted-foreground">/ 2.5L goal</span>
        </div>
        
        <Progress 
          value={percentage} 
          className="h-2 bg-muted [&>div]:bg-sky-400"
        />
        
        {isLoading ? (
          <span className="text-xs text-muted-foreground">Loading...</span>
        ) : percentage >= 100 ? (
          <span className="text-xs text-emerald-400">🎉 Goal reached!</span>
        ) : (
          <span className="text-xs text-muted-foreground">
            {((DAILY_GOAL_ML - totalMl) / 1000).toFixed(1)}L to go • Tap to log
          </span>
        )}
      </div>
    </button>
  );
}
