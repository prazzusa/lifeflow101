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
  Calendar,
  Flame,
  ThumbsUp
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";

// Category configuration
const categories = [
  { id: "habits", label: "Habits", color: "hsl(217, 91%, 60%)" },
  { id: "workout", label: "Workout", color: "hsl(142, 71%, 45%)" },
  { id: "nutrition", label: "Nutrition", color: "hsl(32, 95%, 55%)" },
  { id: "weight", label: "Weight", color: "hsl(271, 91%, 65%)" },
  { id: "reminders", label: "Reminders", color: "hsl(330, 81%, 60%)" },
  { id: "reflection", label: "Reflection", color: "hsl(45, 93%, 58%)" },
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

// Workout chart data
const workoutChartData = [
  { week: "W1", workouts: 2, calories: 800 },
  { week: "W1", workouts: 2, calories: 900 },
  { week: "W2", workouts: 3, calories: 1200 },
  { week: "W3", workouts: 4, calories: 1600 },
  { week: "W4", workouts: 5, calories: 2100 },
];

// Nutrition chart data
const nutritionChartData = [
  { week: "W1", calories: 1800 },
  { week: "W3", calories: 2100 },
  { week: "W2", calories: 1950 },
  { week: "W3", calories: 2200 },
  { week: "W4", calories: 2050 },
  { week: "W4", calories: 2100 },
];

// Weight chart data
const weightChartData = [
  { week: "W1", weight: 186.3 },
  { week: "W1", weight: 186.0 },
  { week: "W2", weight: 185.2 },
  { week: "W3", weight: 184.5 },
  { week: "W4", weight: 183.2 },
];

// Reminders data
const remindersHeatmapData = [
  { hour: "6AM", mon: 2, tue: 1, wed: 3, thu: 2, fri: 1, sat: 0, sun: 1 },
  { hour: "9AM", mon: 4, tue: 5, wed: 4, thu: 3, fri: 4, sat: 2, sun: 2 },
  { hour: "12PM", mon: 3, tue: 2, wed: 3, thu: 4, fri: 3, sat: 1, sun: 1 },
  { hour: "3PM", mon: 2, tue: 3, wed: 2, thu: 2, fri: 2, sat: 3, sun: 2 },
  { hour: "6PM", mon: 5, tue: 4, wed: 5, thu: 5, fri: 4, sat: 4, sun: 3 },
  { hour: "9PM", mon: 3, tue: 2, wed: 2, thu: 3, fri: 1, sat: 2, sun: 1 },
];

const remindersTimeData = [
  { time: "Morning", completed: 85, pending: 15 },
  { time: "Afternoon", completed: 72, pending: 28 },
  { time: "Evening", completed: 91, pending: 9 },
];

// Reflection data
const reflectionMoodData = [
  { mood: "Calm", value: 35, color: "hsl(200, 70%, 60%)" },
  { mood: "Happy", value: 28, color: "hsl(45, 93%, 58%)" },
  { mood: "Focused", value: 22, color: "hsl(142, 71%, 45%)" },
  { mood: "Stressed", value: 10, color: "hsl(330, 81%, 60%)" },
  { mood: "Tired", value: 5, color: "hsl(271, 91%, 65%)" },
];

const wordCloudData = [
  { word: "grateful", size: 24, opacity: 1 },
  { word: "productive", size: 20, opacity: 0.9 },
  { word: "family", size: 18, opacity: 0.85 },
  { word: "work", size: 22, opacity: 0.95 },
  { word: "health", size: 19, opacity: 0.88 },
  { word: "exercise", size: 16, opacity: 0.8 },
  { word: "sleep", size: 17, opacity: 0.82 },
  { word: "goals", size: 15, opacity: 0.75 },
  { word: "peace", size: 14, opacity: 0.7 },
  { word: "growth", size: 18, opacity: 0.85 },
];

const reflectionCalendarData = [
  { day: 1, logged: true, mood: "calm" },
  { day: 2, logged: true, mood: "happy" },
  { day: 3, logged: false, mood: null },
  { day: 4, logged: true, mood: "focused" },
  { day: 5, logged: true, mood: "calm" },
  { day: 6, logged: false, mood: null },
  { day: 7, logged: true, mood: "happy" },
  { day: 8, logged: true, mood: "stressed" },
  { day: 9, logged: true, mood: "calm" },
  { day: 10, logged: false, mood: null },
  { day: 11, logged: true, mood: "focused" },
  { day: 12, logged: true, mood: "happy" },
  { day: 13, logged: true, mood: "calm" },
  { day: 14, logged: false, mood: null },
];

// Macro data for donut charts
const macroData = {
  calories: { value: 2200, label: "Calories" },
  carbs: { value: 25, label: "Carbs", color: "hsl(32, 95%, 55%)" },
  fat: { value: 25, label: "Fat", color: "hsl(142, 71%, 45%)" },
};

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

// Donut Chart Component for Macros
function MacroDonut({ 
  value, 
  label, 
  color, 
  size = 80 
}: { 
  value: number; 
  label: string; 
  color: string;
  size?: number;
}) {
  const data = [
    { value: value, fill: color },
    { value: 100 - value, fill: "rgba(255,255,255,0.1)" }
  ];

  return (
    <div className="flex flex-col items-center">
      <div style={{ width: size, height: size }} className="relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={size * 0.35}
              outerRadius={size * 0.45}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
              strokeWidth={0}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-sm">{value}%</span>
        </div>
      </div>
      <div className="flex items-center gap-1 mt-1">
        <div className="w-2 h-2 rounded-full" style={{ background: color }} />
        <span className="text-muted-foreground text-xs">{label}</span>
      </div>
    </div>
  );
}

// Workout Insights Component
function WorkoutInsights() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Main Workout Card */}
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(142, 71%, 45%, 0.15) 0%, hsl(142, 71%, 45%, 0.05) 100%)",
          borderColor: "hsl(142, 71%, 45%, 0.3)"
        }}
      >
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[hsl(142,71%,45%)] blur-3xl opacity-20" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[hsl(142,71%,45%)]/20 flex items-center justify-center">
              <Dumbbell className="w-4 h-4 text-[hsl(142,71%,45%)]" />
            </div>
            <span className="text-[hsl(142,71%,45%)] font-semibold text-lg">Workout</span>
          </div>

          <p className="text-white/80 text-sm mb-1">
            You completed <span className="text-white font-semibold">11 workouts</span> last month
          </p>
          <div className="flex items-center gap-1 mb-4">
            <TrendingUp className="w-4 h-4 text-[hsl(142,71%,45%)]" />
            <span className="text-[hsl(142,71%,45%)] font-semibold">+37%</span>
            <span className="text-muted-foreground text-sm">from the previous month</span>
          </div>

          {/* Line Chart */}
          <div className="h-40 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={workoutChartData}>
                <defs>
                  <linearGradient id="workoutGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="week" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }}
                />
                <YAxis hide />
                <Area 
                  type="monotone"
                  dataKey="calories" 
                  stroke="hsl(142, 71%, 45%)"
                  strokeWidth={3}
                  fill="url(#workoutGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Best Workout Day Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-[hsl(142,71%,45%)] font-semibold mb-3">Best Workout Day</h3>
        
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-[hsl(142,71%,45%)]/20 flex items-center justify-center">
            <Flame className="w-5 h-5 text-[hsl(142,71%,45%)]" />
          </div>
          <div>
            <p className="text-white text-xl font-bold">Sunday</p>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground text-sm">⭐ 5 workouts</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-muted-foreground text-sm">Most consistent</span>
          <ThumbsUp className="w-4 h-4 text-yellow-500" />
        </div>

        <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
          <p className="text-muted-foreground text-sm">Avg. of <span className="text-white font-semibold">3,635</span> calories burned</p>
          <div className="flex items-center gap-1 mt-1">
            <Flame className="w-3 h-3 text-yellow-500" />
            <span className="text-[hsl(142,71%,45%)] text-sm font-medium">+273/week</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Nutrition Insights Component
function NutritionInsights() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Main Nutrition Card */}
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(32, 95%, 55%, 0.15) 0%, hsl(32, 95%, 55%, 0.05) 100%)",
          borderColor: "hsl(32, 95%, 55%, 0.3)"
        }}
      >
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[hsl(32,95%,55%)] blur-3xl opacity-20" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-[hsl(32,95%,55%)] blur-3xl opacity-10" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[hsl(32,95%,55%)]/20 flex items-center justify-center">
              <Apple className="w-4 h-4 text-[hsl(32,95%,55%)]" />
            </div>
            <span className="text-[hsl(32,95%,55%)] font-semibold text-lg">Nutrition</span>
          </div>

          <p className="text-white/80 text-sm mb-4">
            You hit your calorie goal <span className="text-white font-semibold">20 days</span> last month
          </p>

          {/* Bar Chart */}
          <div className="h-36 -mx-2 mb-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={nutritionChartData} barCategoryGap="15%">
                <defs>
                  <linearGradient id="nutritionGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(32, 95%, 55%)" stopOpacity={1} />
                    <stop offset="100%" stopColor="hsl(32, 95%, 55%)" stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="week" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 10 }}
                  domain={[1500, 2400]}
                  ticks={[1800, 2200]}
                  width={35}
                />
                <Bar 
                  dataKey="calories" 
                  fill="url(#nutritionGradient)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Macro Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-4">Macro Balance</h3>
        
        <div className="flex justify-around items-center mb-4">
          {/* Calories Donut - larger */}
          <div className="flex flex-col items-center">
            <div style={{ width: 90, height: 90 }} className="relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { value: 85, fill: "hsl(32, 95%, 55%)" },
                      { value: 15, fill: "rgba(255,255,255,0.1)" }
                    ]}
                    innerRadius={30}
                    outerRadius={40}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                    strokeWidth={0}
                  >
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-white font-bold text-sm">2,200</span>
              </div>
            </div>
          </div>
          
          <MacroDonut value={25} label="Carbs" color="hsl(32, 95%, 55%)" size={70} />
          <MacroDonut value={25} label="Fat" color="hsl(142, 71%, 45%)" size={70} />
        </div>
      </motion.div>

      {/* Daily Averages Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-3">Daily Averages</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-muted-foreground text-xs mb-1">Avg. calories/day</p>
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-[hsl(32,95%,55%)]" />
              <span className="text-white font-bold text-lg">2,097</span>
              <span className="text-muted-foreground text-sm">/ 2,200</span>
            </div>
            <p className="text-muted-foreground text-xs mt-1">Protein 119g</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs mb-1">Goal</p>
            <p className="text-white font-bold text-lg">119g</p>
            <p className="text-muted-foreground text-xs mt-1">Goal: 125g</p>
            <p className="text-muted-foreground text-xs">Carbs 261g</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Weight Insights Component
function WeightInsights() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Main Weight Card */}
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(271, 91%, 65%, 0.15) 0%, hsl(271, 91%, 65%, 0.05) 100%)",
          borderColor: "hsl(271, 91%, 65%, 0.3)"
        }}
      >
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[hsl(271,91%,65%)] blur-3xl opacity-20" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[hsl(271,91%,65%)]/20 flex items-center justify-center">
              <Scale className="w-4 h-4 text-[hsl(271,91%,65%)]" />
            </div>
            <span className="text-[hsl(271,91%,65%)] font-semibold text-lg">Weight</span>
          </div>

          <p className="text-white/80 text-sm mb-4">
            You lost <span className="text-white font-semibold">3.1 lbs</span> last month, <span className="text-[hsl(142,71%,45%)]">↓ 1.1%</span> body weight
          </p>

          {/* Line Chart */}
          <div className="h-40 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightChartData}>
                <defs>
                  <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(271, 91%, 65%)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(271, 91%, 65%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="week" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 10 }}
                  domain={[182, 188]}
                  ticks={[184, 186]}
                  width={35}
                />
                <Line 
                  type="monotone"
                  dataKey="weight" 
                  stroke="hsl(271, 91%, 65%)"
                  strokeWidth={3}
                  dot={{ fill: "hsl(271, 91%, 65%)", strokeWidth: 0, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Net Weight Change Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <div className="flex items-center gap-2 mb-3">
          <TrendingDown className="w-5 h-5 text-[hsl(142,71%,45%)]" />
          <span className="text-white font-semibold">Lost 3.1 lbs</span>
        </div>
        
        <p className="text-muted-foreground text-sm mb-4">
          last month, <span className="text-[hsl(142,71%,45%)]">↓1.1%</span> body weight
        </p>

        {/* Mini trend chart */}
        <div className="h-24 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weightChartData}>
              <defs>
                <linearGradient id="weightMiniGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(271, 91%, 65%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(271, 91%, 65%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="week" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 10 }}
              />
              <YAxis hide domain={[182, 188]} />
              <Area 
                type="monotone"
                dataKey="weight" 
                stroke="hsl(271, 91%, 65%)"
                strokeWidth={2}
                fill="url(#weightMiniGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Starting vs Current Weight */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-muted-foreground text-xs mb-1">Starting Weight</p>
            <p className="text-white font-bold text-2xl">186.3 <span className="text-sm font-normal">lbs</span></p>
            <p className="text-muted-foreground text-xs mt-1">Past 30 days</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs mb-1">Current Weight</p>
            <p className="text-white font-bold text-2xl">183.2 <span className="text-sm font-normal">lbs</span></p>
            <p className="text-[hsl(142,71%,45%)] text-sm font-medium mt-1">−3.1 lbs</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Reminders Insights Component
function RemindersInsights() {
  const getHeatmapColor = (value: number) => {
    if (value === 0) return "rgba(255,255,255,0.05)";
    const opacity = Math.min(0.2 + (value / 5) * 0.6, 0.8);
    return `hsl(330, 81%, 60%, ${opacity})`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Main Reminders Card */}
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(330, 81%, 60%, 0.15) 0%, hsl(330, 81%, 60%, 0.05) 100%)",
          borderColor: "hsl(330, 81%, 60%, 0.3)"
        }}
      >
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[hsl(330,81%,60%)] blur-3xl opacity-20" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[hsl(330,81%,60%)]/20 flex items-center justify-center">
              <Bell className="w-4 h-4 text-[hsl(330,81%,60%)]" />
            </div>
            <span className="text-[hsl(330,81%,60%)] font-semibold text-lg">Reminders</span>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div>
              <p className="text-white text-3xl font-bold">87%</p>
              <p className="text-muted-foreground text-sm">Completion rate</p>
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-[hsl(142,71%,45%)]" />
              <span className="text-[hsl(142,71%,45%)] font-semibold">+12%</span>
              <span className="text-muted-foreground text-xs">vs last month</span>
            </div>
          </div>

          {/* Completion Donut */}
          <div className="flex justify-center mb-4">
            <div style={{ width: 120, height: 120 }} className="relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { value: 87, fill: "hsl(330, 81%, 60%)" },
                      { value: 13, fill: "rgba(255,255,255,0.1)" }
                    ]}
                    innerRadius={40}
                    outerRadius={55}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                    strokeWidth={0}
                  >
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-white font-bold text-xl">156</span>
                <span className="text-muted-foreground text-xs">completed</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Time of Day Response Pattern */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-4">Response by Time of Day</h3>
        
        <div className="space-y-3">
          {remindersTimeData.map((item) => (
            <div key={item.time} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{item.time}</span>
                <span className="text-white font-medium">{item.completed}%</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.completed}%` }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="h-full rounded-full"
                  style={{ background: "linear-gradient(90deg, hsl(330, 81%, 60%), hsl(330, 81%, 70%))" }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Heatmap Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-4">Activity Heatmap</h3>
        <p className="text-muted-foreground text-xs mb-4">Most active reminder times</p>
        
        <div className="overflow-x-auto">
          <div className="min-w-[280px]">
            {/* Day headers */}
            <div className="grid grid-cols-8 gap-1 mb-2">
              <div className="text-xs text-muted-foreground"></div>
              {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
                <div key={i} className="text-xs text-muted-foreground text-center">{day}</div>
              ))}
            </div>
            
            {/* Heatmap rows */}
            {remindersHeatmapData.map((row) => (
              <div key={row.hour} className="grid grid-cols-8 gap-1 mb-1">
                <div className="text-xs text-muted-foreground pr-1">{row.hour}</div>
                {[row.mon, row.tue, row.wed, row.thu, row.fri, row.sat, row.sun].map((val, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.02 }}
                    className="aspect-square rounded-md"
                    style={{ background: getHeatmapColor(val) }}
                    whileHover={{ scale: 1.2 }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-end gap-2 mt-3">
          <span className="text-xs text-muted-foreground">Less</span>
          <div className="flex gap-1">
            {[0.1, 0.3, 0.5, 0.7, 0.9].map((opacity, i) => (
              <div 
                key={i}
                className="w-3 h-3 rounded-sm"
                style={{ background: `hsl(330, 81%, 60%, ${opacity})` }}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">More</span>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
        >
          <Clock className="w-5 h-5 text-[hsl(330,81%,60%)] mb-2" />
          <p className="text-white font-bold text-lg">2.3 min</p>
          <p className="text-muted-foreground text-xs">Avg. response time</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
        >
          <Bell className="w-5 h-5 text-[hsl(330,81%,60%)] mb-2" />
          <p className="text-white font-bold text-lg">6 PM</p>
          <p className="text-muted-foreground text-xs">Peak activity</p>
        </motion.div>
      </div>
    </motion.div>
  );
}

// Reflection Insights Component
function ReflectionInsights() {
  const moodColors: Record<string, string> = {
    calm: "hsl(200, 70%, 60%)",
    happy: "hsl(45, 93%, 58%)",
    focused: "hsl(142, 71%, 45%)",
    stressed: "hsl(330, 81%, 60%)",
    tired: "hsl(271, 91%, 65%)",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Main Reflection Card */}
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(45, 93%, 58%, 0.15) 0%, hsl(45, 93%, 58%, 0.05) 100%)",
          borderColor: "hsl(45, 93%, 58%, 0.3)"
        }}
      >
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[hsl(45,93%,58%)] blur-3xl opacity-20" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[hsl(45,93%,58%)]/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[hsl(45,93%,58%)]" />
            </div>
            <span className="text-[hsl(45,93%,58%)] font-semibold text-lg">Reflection</span>
          </div>

          <p className="text-white/80 text-sm mb-1">
            You logged <span className="text-white font-semibold">24 reflections</span> this month
          </p>
          <div className="flex items-center gap-1 mb-4">
            <TrendingUp className="w-4 h-4 text-[hsl(142,71%,45%)]" />
            <span className="text-[hsl(142,71%,45%)] font-semibold">+8</span>
            <span className="text-muted-foreground text-sm">from last month</span>
          </div>

          {/* Mood Distribution Pie Chart */}
          <div className="flex items-center justify-center gap-4">
            <div style={{ width: 140, height: 140 }} className="relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reflectionMoodData}
                    innerRadius={35}
                    outerRadius={60}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                    strokeWidth={0}
                  >
                    {reflectionMoodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl">😌</span>
                <span className="text-white text-xs font-medium">Calm</span>
              </div>
            </div>
            
            {/* Legend */}
            <div className="space-y-2">
              {reflectionMoodData.slice(0, 4).map((item) => (
                <div key={item.mood} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                  <span className="text-muted-foreground text-xs">{item.mood}</span>
                  <span className="text-white text-xs font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Word Cloud Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-4">Common Themes</h3>
        
        <div className="flex flex-wrap gap-2 justify-center py-4">
          {wordCloudData.map((item, index) => (
            <motion.span
              key={item.word}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: item.opacity, scale: 1 }}
              transition={{ delay: 0.2 + index * 0.05 }}
              className="px-3 py-1 rounded-full border border-white/10"
              style={{ 
                fontSize: item.size,
                color: `rgba(255, 255, 255, ${item.opacity})`,
                background: `hsl(45, 93%, 58%, ${item.opacity * 0.15})`
              }}
              whileHover={{ scale: 1.1 }}
            >
              {item.word}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* Calendar View Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">December 2025</h3>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[hsl(45,93%,58%)]" />
          </div>
        </div>
        
        {/* Week days header */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
            <div key={i} className="text-xs text-muted-foreground text-center">{day}</div>
          ))}
        </div>
        
        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Empty cells for month start */}
          {[...Array(1)].map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          
          {reflectionCalendarData.map((day) => (
            <motion.div
              key={day.day}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 + day.day * 0.02 }}
              className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium relative ${
                day.logged 
                  ? "bg-[hsl(45,93%,58%)]/20 text-white" 
                  : "bg-white/5 text-muted-foreground"
              }`}
              whileHover={{ scale: 1.1 }}
            >
              {day.day}
              {day.logged && day.mood && (
                <div 
                  className="absolute -top-1 -right-1 w-2 h-2 rounded-full"
                  style={{ background: moodColors[day.mood] || moodColors.calm }}
                />
              )}
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
          <div className="text-center">
            <p className="text-white font-bold">10</p>
            <p className="text-muted-foreground text-xs">Days logged</p>
          </div>
          <div className="text-center">
            <p className="text-white font-bold">5</p>
            <p className="text-muted-foreground text-xs">Day streak</p>
          </div>
          <div className="text-center">
            <p className="text-white font-bold">71%</p>
            <p className="text-muted-foreground text-xs">This month</p>
          </div>
        </div>
      </motion.div>

      {/* Top Mood Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-3">Your Top Mood</h3>
        
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[hsl(200,70%,60%)]/20 flex items-center justify-center">
            <span className="text-3xl">😌</span>
          </div>
          <div>
            <p className="text-white font-bold text-xl">Calm</p>
            <p className="text-muted-foreground text-sm">35% of your reflections</p>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3 text-[hsl(142,71%,45%)]" />
              <span className="text-[hsl(142,71%,45%)] text-xs font-medium">+5% from last month</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Habits Insights Component (existing content extracted)
function HabitsInsights({ activeTimeFilter, setActiveTimeFilter }: { activeTimeFilter: string; setActiveTimeFilter: (filter: string) => void }) {
  return (
    <>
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
    </>
  );
}

export default function InsightsPage() {
  const [activeCategory, setActiveCategory] = useState("habits");
  const [activeTimeFilter, setActiveTimeFilter] = useState("4W");
  const [showFilters, setShowFilters] = useState(false);

  const renderCategoryContent = () => {
    switch (activeCategory) {
      case "workout":
        return <WorkoutInsights />;
      case "nutrition":
        return <NutritionInsights />;
      case "weight":
        return <WeightInsights />;
      case "reminders":
        return <RemindersInsights />;
      case "reflection":
        return <ReflectionInsights />;
      default:
        return <HabitsInsights activeTimeFilter={activeTimeFilter} setActiveTimeFilter={setActiveTimeFilter} />;
    }
  };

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
          <h1 className="text-2xl font-bold text-white capitalize">{activeCategory}</h1>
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
        {/* Time Filter & Filters Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-sm text-white">Last 30 Days</span>
          </div>
          <motion.button
            onClick={() => setShowFilters(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10"
            whileTap={{ scale: 0.95 }}
          >
            <Filter className="w-4 h-4 text-primary" />
            <span className="text-sm text-white">Filters</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </motion.button>
        </div>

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
          </div>
        </div>

        {/* Category-specific Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderCategoryContent()}
          </motion.div>
        </AnimatePresence>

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
