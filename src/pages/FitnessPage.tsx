import { motion } from "framer-motion";
import { Footprints, Timer, TrendingUp, Heart } from "lucide-react";
import { MobileLayout, MobileHeader, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";

const statsData = [
  { icon: Footprints, label: "Steps", value: "7,842", target: "10,000", progress: 78, color: "bg-fitness" },
  { icon: Timer, label: "Active Minutes", value: "45", target: "60 min", progress: 75, color: "bg-primary" },
];

const weeklyData = [
  { day: "Mon", value: 65 },
  { day: "Tue", value: 80 },
  { day: "Wed", value: 45 },
  { day: "Thu", value: 90 },
  { day: "Fri", value: 70 },
  { day: "Sat", value: 55 },
  { day: "Sun", value: 78 },
];

export default function FitnessPage() {
  return (
    <MobileLayout>
      <MobileHeader title="Fitness" subtitle="Movement keeps you balanced" />

      <MobileContent>
        {/* Main Stats */}
        <div className="space-y-4 mb-8">
          {statsData.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-2xl p-5"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-xl ${stat.color}/10 flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 text-${stat.color.replace('bg-', '')}`} />
                  </div>
                  <div>
                    <p className="text-micro text-muted-foreground">{stat.label}</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-title-lg text-foreground">{stat.value}</span>
                      <span className="text-micro text-muted-foreground">/ {stat.target}</span>
                    </div>
                  </div>
                </div>
                
                {/* Progress bar */}
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.progress}%` }}
                    transition={{ delay: 0.3 + index * 0.1, duration: 0.8 }}
                    className={`h-full ${stat.color} rounded-full`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Weekly Movement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-title text-foreground">Weekly Movement</h3>
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-success/10">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-micro text-success font-medium">+12%</span>
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 h-32">
            {weeklyData.map((day, index) => (
              <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${day.value}%` }}
                  transition={{ delay: 0.5 + index * 0.05, duration: 0.6 }}
                  className={`w-full max-w-[24px] rounded-full ${
                    index === 6 ? "gradient-success" : "bg-fitness/20"
                  }`}
                />
                <span className="text-micro text-muted-foreground">{day.day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Insight Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 glass-card rounded-2xl p-5 border-l-4 border-secondary"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <h4 className="text-body font-medium text-foreground mb-1">Movement Insight</h4>
              <p className="text-caption text-muted-foreground">
                On days you walk more than 8,000 steps, your sleep quality improves by 15%.
              </p>
            </div>
          </div>
        </motion.div>
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}