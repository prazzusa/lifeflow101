import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { MoodInsights } from "@/components/MoodInsights";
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
  Calendar,
  Flame,
  ChevronLeft,
  ChevronDown,
  Edit2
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
import { format, addDays, startOfWeek, isSameDay } from "date-fns";

// Category configuration
const categories = [
  { id: "habits", label: "Habits", color: "hsl(217, 91%, 60%)" },
  { id: "mood", label: "Mood", color: "hsl(330, 81%, 60%)" },
  { id: "workout", label: "Workout", color: "hsl(142, 71%, 45%)" },
  { id: "nutrition", label: "Nutrition", color: "hsl(32, 95%, 55%)" },
  { id: "weight", label: "Weight", color: "hsl(271, 91%, 65%)" },
  { id: "reminders", label: "Reminders", color: "hsl(45, 93%, 58%)" },
  { id: "reflection", label: "Reflection", color: "hsl(180, 70%, 50%)" },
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

// Reminders Insights Component with Calendar & Next 7 Days
function RemindersInsights() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Generate calendar days
  const generateCalendarDays = () => {
    const start = startOfWeek(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1));
    const days = [];
    for (let i = 0; i < 35; i++) {
      days.push(addDays(start, i));
    }
    return days;
  };

  const calendarDays = generateCalendarDays();

  // Mock data for reminders
  const upcomingReminders = [
    { id: "1", title: "Team standup", time: "Tomorrow 9:00 AM", category: "work" },
    { id: "2", title: "Dentist appointment", time: "Wed 2:00 PM", category: "health" },
    { id: "3", title: "Call mom", time: "Thu 6:00 PM", category: "personal" },
    { id: "4", title: "Review budget", time: "Fri 10:00 AM", category: "finance" },
    { id: "5", title: "Gym session", time: "Sat 8:00 AM", category: "fitness" },
  ];

  const remindersByDate: Record<number, number> = {
    5: 2, 8: 1, 12: 3, 15: 1, 18: 2, 22: 1, 25: 4, 28: 1
  };

  const getHeatmapColor = (value: number) => {
    if (value === 0) return "transparent";
    const opacity = Math.min(0.3 + (value / 4) * 0.5, 0.8);
    return `hsl(330, 81%, 60%, ${opacity})`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Main Stats Card */}
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(330, 81%, 60%, 0.15) 0%, hsl(330, 81%, 60%, 0.05) 100%)",
          borderColor: "hsl(330, 81%, 60%, 0.3)"
        }}
      >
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
        </div>
      </motion.div>

      {/* Calendar View */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[hsl(330,81%,60%)]" />
            {format(currentMonth, "MMMM yyyy")}
          </h3>
          <div className="flex gap-1">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))}
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4 text-white" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))}
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4 text-white" />
            </motion.button>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
            <div key={i} className="text-xs text-muted-foreground text-center py-1">{day}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, i) => {
            const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
            const isToday = isSameDay(day, new Date());
            const reminderCount = remindersByDate[day.getDate()] || 0;
            
            return (
              <motion.button
                key={i}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedDate(day)}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs relative ${
                  !isCurrentMonth ? "opacity-30" : ""
                } ${isToday ? "ring-2 ring-[hsl(330,81%,60%)]" : ""} ${
                  selectedDate && isSameDay(day, selectedDate) ? "bg-[hsl(330,81%,60%)]" : ""
                }`}
                style={{ 
                  background: reminderCount > 0 && !(selectedDate && isSameDay(day, selectedDate)) 
                    ? getHeatmapColor(reminderCount) 
                    : undefined 
                }}
              >
                <span className={`font-medium ${
                  selectedDate && isSameDay(day, selectedDate) ? "text-white" : "text-white"
                }`}>
                  {day.getDate()}
                </span>
                {reminderCount > 0 && (
                  <div className="w-1 h-1 rounded-full bg-[hsl(330,81%,60%)] mt-0.5" />
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Next 7 Days */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-[hsl(330,81%,60%)]" />
          Next 7 Days
        </h3>
        
        <div className="space-y-3">
          {upcomingReminders.map((reminder) => (
            <motion.div
              key={reminder.id}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10"
            >
              <div className="w-10 h-10 rounded-full bg-[hsl(330,81%,60%)]/20 flex items-center justify-center">
                <Bell className="w-4 h-4 text-[hsl(330,81%,60%)]" />
              </div>
              <div className="flex-1">
                <p className="text-white font-medium text-sm">{reminder.title}</p>
                <p className="text-muted-foreground text-xs">{reminder.time}</p>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <Edit2 className="w-3.5 h-3.5 text-muted-foreground" />
              </motion.button>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Insight Blocks */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
        >
          <Sparkles className="w-5 h-5 text-[hsl(330,81%,60%)] mb-2" />
          <p className="text-white font-medium text-sm">Morning Hero</p>
          <p className="text-muted-foreground text-xs mt-1">Most reminders completed before noon</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
        >
          <TrendingDown className="w-5 h-5 text-warning mb-2" />
          <p className="text-white font-medium text-sm">Weekend Dip</p>
          <p className="text-muted-foreground text-xs mt-1">Lower response rates on weekends</p>
        </motion.div>
      </div>
    </motion.div>
  );
}

// Workout Insights Component
function WorkoutInsights() {
  const workoutChartData = [
    { week: "W1", workouts: 2, calories: 800 },
    { week: "W2", workouts: 3, calories: 1200 },
    { week: "W3", workouts: 4, calories: 1600 },
    { week: "W4", workouts: 5, calories: 2100 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(142, 71%, 45%, 0.15) 0%, hsl(142, 71%, 45%, 0.05) 100%)",
          borderColor: "hsl(142, 71%, 45%, 0.3)"
        }}
      >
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
    </motion.div>
  );
}

// Nutrition Insights Component
function NutritionInsights() {
  const nutritionChartData = [
    { week: "W1", calories: 1800 },
    { week: "W2", calories: 1950 },
    { week: "W3", calories: 2100 },
    { week: "W4", calories: 2050 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(32, 95%, 55%, 0.15) 0%, hsl(32, 95%, 55%, 0.05) 100%)",
          borderColor: "hsl(32, 95%, 55%, 0.3)"
        }}
      >
        <div className="absolute top-0 right-0 w-40 h-40 bg-[hsl(32,95%,55%)] blur-3xl opacity-20" />
        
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
                <YAxis hide />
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
        transition={{ duration: 0.22 }}
        className="p-5 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10"
      >
        <h3 className="text-white font-semibold mb-4">Macro Balance</h3>
        
        <div className="flex justify-around items-center">
          <MacroDonut value={50} label="Protein" color="hsl(32, 95%, 55%)" size={70} />
          <MacroDonut value={25} label="Carbs" color="hsl(142, 71%, 45%)" size={70} />
          <MacroDonut value={25} label="Fat" color="hsl(271, 91%, 65%)" size={70} />
        </div>
      </motion.div>
    </motion.div>
  );
}

// Weight Insights Component
function WeightInsights() {
  const weightChartData = [
    { week: "W1", weight: 186.3 },
    { week: "W2", weight: 185.2 },
    { week: "W3", weight: 184.5 },
    { week: "W4", weight: 183.2 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(271, 91%, 65%, 0.15) 0%, hsl(271, 91%, 65%, 0.05) 100%)",
          borderColor: "hsl(271, 91%, 65%, 0.3)"
        }}
      >
        <div className="absolute top-0 right-0 w-40 h-40 bg-[hsl(271,91%,65%)] blur-3xl opacity-20" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[hsl(271,91%,65%)]/20 flex items-center justify-center">
              <Scale className="w-4 h-4 text-[hsl(271,91%,65%)]" />
            </div>
            <span className="text-[hsl(271,91%,65%)] font-semibold text-lg">Weight</span>
          </div>

          <p className="text-white/80 text-sm mb-4">
            You lost <span className="text-white font-semibold">3.1 lbs</span> last month
          </p>

          <div className="h-40 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightChartData}>
                <XAxis 
                  dataKey="week" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }}
                />
                <YAxis hide domain={[182, 188]} />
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
    </motion.div>
  );
}

// Habits Insights Component
function HabitsInsights() {
  const habitsChartData = [
    { day: "M", percent: 40 },
    { day: "T", percent: 55 },
    { day: "W", percent: 65 },
    { day: "T", percent: 50 },
    { day: "F", percent: 75 },
    { day: "S", percent: 90 },
    { day: "S", percent: 100 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(217, 91%, 60%, 0.15) 0%, hsl(217, 91%, 60%, 0.05) 100%)",
          borderColor: "hsl(217, 91%, 60%, 0.3)"
        }}
      >
        <div className="absolute top-0 right-0 w-40 h-40 bg-[hsl(217,91%,60%)] blur-3xl opacity-20" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[hsl(217,91%,60%)]/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[hsl(217,91%,60%)]" />
            </div>
            <span className="text-[hsl(217,91%,60%)] font-semibold text-lg">Habits</span>
          </div>

          <p className="text-white/80 text-sm mb-1">
            <span className="text-white font-semibold">68%</span> completion rate this week
          </p>
          <div className="flex items-center gap-1 mb-4">
            <TrendingUp className="w-4 h-4 text-[hsl(142,71%,45%)]" />
            <span className="text-[hsl(142,71%,45%)] font-semibold">+8%</span>
            <span className="text-muted-foreground text-sm">from last week</span>
          </div>

          <div className="h-32 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={habitsChartData} barCategoryGap="20%">
                <XAxis 
                  dataKey="day" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(215, 16%, 55%)', fontSize: 12 }}
                />
                <YAxis hide />
                <Bar 
                  dataKey="percent" 
                  fill="hsl(217, 91%, 60%)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Reflection Insights Component
function ReflectionInsights() {
  const reflectionMoodData = [
    { mood: "Calm", value: 35, color: "hsl(200, 70%, 60%)" },
    { mood: "Happy", value: 28, color: "hsl(45, 93%, 58%)" },
    { mood: "Focused", value: 22, color: "hsl(142, 71%, 45%)" },
    { mood: "Stressed", value: 10, color: "hsl(330, 81%, 60%)" },
    { mood: "Tired", value: 5, color: "hsl(271, 91%, 65%)" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <motion.div
        className="p-5 rounded-3xl border border-white/10 relative overflow-hidden"
        style={{ 
          background: "linear-gradient(135deg, hsl(45, 93%, 58%, 0.15) 0%, hsl(45, 93%, 58%, 0.05) 100%)",
          borderColor: "hsl(45, 93%, 58%, 0.3)"
        }}
      >
        <div className="absolute top-0 right-0 w-40 h-40 bg-[hsl(45,93%,58%)] blur-3xl opacity-20" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[hsl(45,93%,58%)]/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[hsl(45,93%,58%)]" />
            </div>
            <span className="text-[hsl(45,93%,58%)] font-semibold text-lg">Reflection</span>
          </div>

          <p className="text-white/80 text-sm mb-4">
            You logged <span className="text-white font-semibold">24 reflections</span> this month
          </p>

          {/* Mood Distribution */}
          <div className="flex items-center justify-center gap-4">
            <div style={{ width: 120, height: 120 }} className="relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reflectionMoodData}
                    innerRadius={35}
                    outerRadius={55}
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
                <span className="text-white font-bold text-lg">24</span>
                <span className="text-muted-foreground text-xs">entries</span>
              </div>
            </div>

            <div className="space-y-1">
              {reflectionMoodData.slice(0, 3).map((mood) => (
                <div key={mood.mood} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: mood.color }} />
                  <span className="text-muted-foreground text-xs">{mood.mood}</span>
                  <span className="text-white text-xs font-medium">{mood.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function InsightsPage() {
  const [activeCategory, setActiveCategory] = useState("habits");
  const [activeTimeFilter, setActiveTimeFilter] = useState("4W");

  const renderCategoryContent = () => {
    switch (activeCategory) {
      case "habits":
        return <HabitsInsights />;
      case "mood":
        return <MoodInsights />;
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
        return <HabitsInsights />;
    }
  };

  return (
    <MobileLayout>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-5 pt-safe-top pb-4"
      >
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-foreground">Insights</h1>
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="w-10 h-10 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center"
          >
            <Filter className="w-5 h-5 text-muted-foreground" />
          </motion.button>
        </div>

        {/* Time Filters */}
        <div className="flex gap-2 mb-4">
          {timeFilters.map((filter) => (
            <motion.button
              key={filter}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTimeFilter(filter)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTimeFilter === filter
                  ? "bg-primary text-white"
                  : "bg-muted/50 text-muted-foreground border border-border/50"
              }`}
            >
              {filter}
            </motion.button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5">
          {categories.map((cat) => (
            <motion.button
              key={cat.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? "text-white"
                  : "bg-muted/50 text-muted-foreground border border-border/50"
              }`}
              style={{
                background: activeCategory === cat.id ? cat.color : undefined,
              }}
            >
              {cat.label}
            </motion.button>
          ))}
        </div>
      </motion.div>

      <MobileContent className="pb-24">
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
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
