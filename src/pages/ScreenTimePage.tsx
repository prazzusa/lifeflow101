import { motion } from "framer-motion";
import { Smartphone, TrendingDown, Clock, MessageCircle, Instagram, Youtube, Chrome } from "lucide-react";
import { MobileLayout, MobileHeader, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";

const appUsage = [
  { icon: Instagram, name: "Instagram", time: "1h 23m", color: "bg-pink-500" },
  { icon: Youtube, name: "YouTube", time: "58m", color: "bg-red-500" },
  { icon: MessageCircle, name: "Messages", time: "42m", color: "bg-success" },
  { icon: Chrome, name: "Browser", time: "35m", color: "bg-primary" },
];

const weeklyData = [
  { day: "Mon", hours: 4.2 },
  { day: "Tue", hours: 3.8 },
  { day: "Wed", hours: 5.1 },
  { day: "Thu", hours: 3.2 },
  { day: "Fri", hours: 4.5 },
  { day: "Sat", hours: 6.2 },
  { day: "Sun", hours: 3.5 },
];

export default function ScreenTimePage() {
  const todayTime = "3h 42m";
  const yesterdayTime = "4h 15m";
  const percentChange = -13;

  return (
    <MobileLayout>
      <MobileHeader title="Screen Time" subtitle="Less screen, more presence" />

      <MobileContent>
        {/* Today's Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-6 mb-6 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-focus/10 flex items-center justify-center mx-auto mb-4">
            <Smartphone className="w-8 h-8 text-focus" />
          </div>
          
          <span className="text-display-lg text-foreground font-bold">{todayTime}</span>
          <p className="text-caption text-muted-foreground mt-1">Today's screen time</p>

          <div className="flex items-center justify-center gap-1 mt-3">
            <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-success/10">
              <TrendingDown className="w-4 h-4 text-success" />
              <span className="text-caption text-success font-medium">{percentChange}%</span>
            </div>
            <span className="text-micro text-muted-foreground">vs yesterday ({yesterdayTime})</span>
          </div>
        </motion.div>

        {/* Weekly Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-2xl p-5 mb-6"
        >
          <h3 className="text-title text-foreground mb-4">Weekly Overview</h3>
          
          <div className="flex items-end justify-between gap-2 h-28">
            {weeklyData.map((day, index) => {
              const maxHours = Math.max(...weeklyData.map(d => d.hours));
              const height = (day.hours / maxHours) * 100;
              const isToday = index === weeklyData.length - 1;

              return (
                <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-micro text-muted-foreground">{day.hours}h</span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ delay: 0.4 + index * 0.05, duration: 0.6 }}
                    className={`w-full max-w-[24px] rounded-full ${
                      isToday ? "bg-focus" : "bg-focus/20"
                    }`}
                  />
                  <span className={`text-micro ${isToday ? "text-focus font-medium" : "text-muted-foreground"}`}>
                    {day.day}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* App Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-title text-foreground mb-4">Most Used</h3>
          <div className="space-y-3">
            {appUsage.map((app, index) => {
              const Icon = app.icon;
              return (
                <motion.div
                  key={app.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="glass-card rounded-2xl p-4 flex items-center gap-4"
                >
                  <div className={`w-10 h-10 rounded-xl ${app.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-body font-medium text-foreground">{app.name}</p>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span className="text-caption">{app.time}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Encouragement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-6 glass-card rounded-2xl p-5 border-l-4 border-focus"
        >
          <p className="text-body text-foreground">
            "Less screen time often leads to better focus and deeper connections."
          </p>
        </motion.div>
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}