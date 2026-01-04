import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { 
  Bell, 
  Filter, 
  TrendingUp, 
  TrendingDown,
  Dumbbell,
  Apple,
  Scale,
  Clock,
  Sparkles,
  ChevronRight,
  Trophy,
  ExternalLink,
  Calendar
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";

// Category configuration
const categories = [
  { id: "habits", label: "Habits", color: "hsl(217, 91%, 60%)" },
  { id: "workout", label: "Workout", color: "hsl(142, 71%, 45%)" },
  { id: "nutrition", label: "Nutrition", color: "hsl(32, 95%, 55%)" },
  { id: "weight", label: "Weight", color: "hsl(271, 91%, 65%)" },
  { id: "reminders", label: "Reminders", color: "hsl(330, 81%, 60%)" },
];

// Mock chart data
const habitsChartData = [
  { day: "M", value: 40, percent: 40 },
  { day: "M", value: 55, percent: 55 },
  { day: "W", value: 65, percent: 65 },
  { day: "V", value: 50, percent: 50 },
  { day: "F", value: 75, percent: 75 },
  { day: "7", value: 90, percent: 90 },
  { day: "S", value: 100, percent: 100 },
];

const timeFilters = ["7D", "4W", "6M", "1Y"];

// Animated counter component
function AnimatedCounter({ value, duration = 1000 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * value));
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [value, duration]);

  return <span>{count.toLocaleString()}</span>;
}

// Top Habit Item
function TopHabitItem({ 
  icon, 
  title, 
  subtitle, 
  percentage, 
  badge,
  badgeIcon 
}: { 
  icon: string;
  title: string; 
  subtitle: string; 
  percentage: number;
  badge: string;
  badgeIcon: React.ReactNode;
}) {
  return (
    <motion.div
      className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10"
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-2xl">
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-white font-medium">{title}</p>
        <p className="text-muted-foreground text-sm">{subtitle}</p>
      </div>
      <div className="text-right">
        <p className="text-white font-semibold">{percentage}%</p>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          {badge}
          {badgeIcon}
        </div>
      </div>
    </motion.div>
  );
}

// Quick Stat Card
function QuickStatCard({
  icon,
  label,
  value,
  subtitle,
  trend,
  color
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtitle: string;
  trend?: string;
  color: string;
}) {
  return (
    <motion.div
      className="flex-1 min-w-[140px] p-4 rounded-2xl border border-white/10 relative overflow-hidden"
      style={{ 
        background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
        borderColor: `${color}30`
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Glow effect */}
      <div 
        className="absolute -top-10 -right-10 w-20 h-20 rounded-full blur-2xl opacity-30"
        style={{ background: color }}
      />
      
      <div className="relative">
        <div className="flex items-center gap-2 mb-2">
          <span style={{ color }}>{icon}</span>
          <span className="text-white font-medium text-sm">{label}</span>
        </div>
        <p className="text-white font-bold text-lg">{value}</p>
        <p className="text-muted-foreground text-xs">{subtitle}</p>
        {trend && (
          <p className="text-[hsl(142,71%,45%)] text-xs mt-1 font-medium">{trend}</p>
        )}
      </div>
    </motion.div>
  );
}

export default function InsightsPage() {
  const [activeCategory, setActiveCategory] = useState("habits");
  const [activeTimeFilter, setActiveTimeFilter] = useState("4W");
  const [showFilters, setShowFilters] = useState(false);

  return (
    <MobileLayout>
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-3 flex items-center justify-between relative"
      >
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-primary/20 to-transparent blur-3xl pointer-events-none" />
        
        <div className="relative">
          <h1 className="text-2xl font-bold text-white">Insights</h1>
          <p className="text-sm text-muted-foreground">Understand your patterns over time</p>
        </div>
        
        <div className="flex items-center gap-3">
          <motion.button
            className="relative w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/10"
            whileTap={{ scale: 0.95 }}
          >
            <Bell className="w-5 h-5 text-muted-foreground" />
          </motion.button>
          <motion.div
            className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/40 to-purple-500/40 border-2 border-white/20"
            whileTap={{ scale: 0.95 }}
          />
        </div>
      </motion.header>

      <MobileContent className="space-y-4">
        {/* Category Tabs */}
        <div className="overflow-x-auto scrollbar-hide -mx-4 px-4">
          <div className="flex gap-2 pb-2">
            {categories.map((cat) => (
              <motion.button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activeCategory === cat.id
                    ? "text-white"
                    : "text-muted-foreground bg-white/5 border border-white/10"
                }`}
                style={{
                  background: activeCategory === cat.id 
                    ? `linear-gradient(135deg, ${cat.color}, ${cat.color}80)` 
                    : undefined
                }}
                whileTap={{ scale: 0.95 }}
              >
                {cat.label}
              </motion.button>
            ))}
            <motion.button
              onClick={() => setShowFilters(true)}
              className="px-3 py-2 rounded-full bg-white/5 border border-white/10"
              whileTap={{ scale: 0.95 }}
            >
              <Sparkles className="w-4 h-4 text-muted-foreground" />
            </motion.button>
          </div>
        </div>

        {/* Filters Button */}
        <motion.button
          onClick={() => setShowFilters(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 ml-auto"
          whileTap={{ scale: 0.95 }}
        >
          <Filter className="w-4 h-4 text-primary" />
          <span className="text-sm text-white">Filters</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </motion.button>

        {/* Main Habits Insight Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 relative overflow-hidden"
        >
          {/* Multicolor glow */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-primary/30 via-purple-500/20 to-transparent blur-3xl" />
          
          <div className="relative">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <span className="text-white font-semibold text-lg">Habits</span>
              </div>
              <motion.button
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 border border-white/10"
                whileTap={{ scale: 0.95 }}
              >
                <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-white">All time</span>
              </motion.button>
            </div>

            {/* Stats */}
            <div className="mb-4">
              <p className="text-white/80 text-sm">
                You completed <span className="text-white font-semibold">75%</span> of habits this month
              </p>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-4 h-4 text-[hsl(142,71%,45%)]" />
                <span className="text-[hsl(142,71%,45%)] font-semibold">+10%</span>
                <span className="text-muted-foreground text-sm">from last month</span>
              </div>
            </div>

            {/* Chart */}
            <div className="h-40 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={habitsChartData} barCategoryGap="20%">
                  <defs>
                    <linearGradient id="habitGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(217, 91%, 60%)" stopOpacity={1} />
                      <stop offset="100%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0.3} />
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="day" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 10 }}
                    ticks={[0, 50, 100]}
                    tickFormatter={(value) => `${value}%`}
                    domain={[0, 100]}
                    width={40}
                  />
                  <Bar 
                    dataKey="percent" 
                    fill="url(#habitGradient)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Trend line overlay hint */}
            <div className="h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50 -mt-16 mb-16 mx-8" />
          </div>
        </motion.div>

        {/* Top Habits Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
        >
          {/* Header with time filters */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Top Habits</h3>
            <div className="flex gap-1">
              {timeFilters.map((filter) => (
                <motion.button
                  key={filter}
                  onClick={() => setActiveTimeFilter(filter)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    activeTimeFilter === filter
                      ? "bg-white/20 text-white"
                      : "text-muted-foreground"
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  {filter}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Habit list */}
          <div className="space-y-3">
            <TopHabitItem
              icon="🧘"
              title="Morning meditation"
              subtitle="Streak: 14 days"
              percentage={100}
              badge="Most consistent"
              badgeIcon={<Trophy className="w-3 h-3 text-yellow-500" />}
            />
            <TopHabitItem
              icon="🚶"
              title="Daily walk"
              subtitle="Completion 87%"
              percentage={87}
              badge="Most improved"
              badgeIcon={<TrendingUp className="w-3 h-3 text-[hsl(142,71%,45%)]" />}
            />
          </div>

          {/* View all link */}
          <motion.button
            className="flex items-center justify-center gap-1 w-full mt-4 py-2 text-sm text-muted-foreground"
            whileTap={{ scale: 0.98 }}
          >
            View all habits
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </motion.div>

        {/* Quick Stats Grid */}
        <div className="overflow-x-auto scrollbar-hide -mx-4 px-4">
          <div className="flex gap-3 pb-2">
            <QuickStatCard
              icon={<Dumbbell className="w-4 h-4" />}
              label="Workout"
              value="3,412"
              subtitle="calories burned last week"
              trend="+15%"
              color="hsl(142, 71%, 45%)"
            />
            <QuickStatCard
              icon={<Apple className="w-4 h-4" />}
              label="Nutrition"
              value="Avg. 2,150"
              subtitle="calories/day"
              color="hsl(32, 95%, 55%)"
            />
            <QuickStatCard
              icon={<Scale className="w-4 h-4" />}
              label="Weight"
              value="182.6 lbs"
              subtitle="-1.5 lbs past 4W"
              color="hsl(271, 91%, 65%)"
            />
            <QuickStatCard
              icon={<Clock className="w-4 h-4" />}
              label="Reflection"
              value="7"
              subtitle="timely reminders completed"
              color="hsl(330, 81%, 60%)"
            />
          </div>
        </div>

        {/* Export Button */}
        <motion.button
          className="w-full py-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center gap-2"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <ExternalLink className="w-4 h-4 text-primary" />
          <span className="text-white font-medium">Export</span>
        </motion.button>

        {/* Bottom spacing for nav */}
        <div className="h-24" />
      </MobileContent>

      {/* Filter Sheet */}
      <AnimatePresence>
        {showFilters && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50"
              onClick={() => setShowFilters(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-card border-t border-white/10 rounded-t-3xl p-6 z-50"
            >
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
              <h3 className="text-white font-semibold text-lg mb-4">Filter Insights</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Time Range</p>
                  <div className="flex gap-2">
                    {["Week", "Month", "Year", "Custom"].map((range) => (
                      <motion.button
                        key={range}
                        className="flex-1 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm"
                        whileTap={{ scale: 0.95 }}
                      >
                        {range}
                      </motion.button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Options</p>
                  <div className="space-y-2">
                    {["Compare to previous period", "Show averages", "Include skipped days"].map((option) => (
                      <div key={option} className="flex items-center justify-between py-2">
                        <span className="text-white text-sm">{option}</span>
                        <div className="w-10 h-6 rounded-full bg-white/10 relative">
                          <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white/30" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <motion.button
                onClick={() => setShowFilters(false)}
                className="w-full py-3 mt-6 rounded-xl bg-primary text-white font-medium"
                whileTap={{ scale: 0.98 }}
              >
                Apply Filters
              </motion.button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <BottomNav />
    </MobileLayout>
  );
}
