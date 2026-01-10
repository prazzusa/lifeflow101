import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { 
  ArrowLeft, 
  CheckCircle2, 
  Circle, 
  Target, 
  Zap, 
  ChevronLeft, 
  ChevronRight,
  Plus,
  Sparkles,
  Check
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { 
  format, 
  subDays, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  addMonths, 
  subMonths,
  startOfWeek,
  endOfWeek,
  isToday,
  getDay
} from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar
} from "recharts";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

// Design System Colors
const COLORS = {
  background: {
    base: "#0E1117",
    gradient: "linear-gradient(180deg, #141822 0%, #0E1117 100%)",
  },
  glass: {
    surface: "rgba(255,255,255,0.05)",
    elevated: "rgba(255,255,255,0.07)",
    border: "rgba(255,255,255,0.08)",
  },
  accent: {
    cyan: "#22D3EE",
    amber: "#FBBF24",
    mint: "#34D399",
    success: "#4ADE80",
  },
  text: {
    primary: "#E5E7EB",
    secondary: "#9CA3AF",
    muted: "#6B7280",
  },
};

type TabType = "habits" | "diary" | "stats";

interface Habit {
  id: string;
  title: string;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  icon: string;
  category: string;
}

interface DayData {
  date: Date;
  habits: Habit[];
  completedCount: number;
  totalCount: number;
}

export default function HabitsDetailPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>("diary");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(subDays(new Date(), 1)); // Default to yesterday
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [allHabits, setAllHabits] = useState<Habit[]>([]);
  const [animatedRate, setAnimatedRate] = useState(0);
  const [animatedCurrentStreak, setAnimatedCurrentStreak] = useState(0);
  const [animatedBestStreak, setAnimatedBestStreak] = useState(0);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Date picker state
  const [pickerMonth, setPickerMonth] = useState(selectedDate.getMonth());
  const [pickerDay, setPickerDay] = useState(selectedDate.getDate());
  const [pickerYear, setPickerYear] = useState(selectedDate.getFullYear());

  // Stats
  const [stats, setStats] = useState({
    totalHabits: 14,
    completedHabits: 9,
    completionRate: 68,
    currentStreak: 5,
    bestStreak: 12,
  });

  // Weekly stats data
  const [weeklyData, setWeeklyData] = useState([
    { week: "W1", rate: 62, completed: 8 },
    { week: "W2", rate: 71, completed: 10 },
    { week: "W3", rate: 68, completed: 9 },
    { week: "W4", rate: 75, completed: 11 },
  ]);

  // Fetch habits data
  useEffect(() => {
    const fetchHabits = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: habitsData } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", session.session.user.id)
        .order("created_at", { ascending: false });

      if (habitsData && habitsData.length > 0) {
        setAllHabits(habitsData);
        
        // Calculate stats
        const completed = habitsData.filter(h => h.completed).length;
        const rate = Math.round((completed / habitsData.length) * 100);
        
        setStats({
          totalHabits: habitsData.length,
          completedHabits: completed,
          completionRate: rate,
          currentStreak: 5,
          bestStreak: 12,
        });
      }
    };

    fetchHabits();
  }, []);

  // Filter habits for selected date
  useEffect(() => {
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    const filteredHabits = allHabits.filter(h => 
      h.created_at.startsWith(dateStr) || 
      (h.completed_at && h.completed_at.startsWith(dateStr))
    );
    
    // If no habits for this date, show demo data
    if (filteredHabits.length === 0) {
      setHabits([
        { id: "1", title: "Drink water", completed: true, completed_at: `${dateStr}T07:00:00`, created_at: dateStr, icon: "💧", category: "health" },
        { id: "2", title: "Meditate", completed: true, completed_at: `${dateStr}T09:00:00`, created_at: dateStr, icon: "🧘", category: "mindfulness" },
        { id: "3", title: "Journal", completed: false, completed_at: null, created_at: dateStr, icon: "📝", category: "reflection" },
      ]);
    } else {
      setHabits(filteredHabits);
    }
  }, [selectedDate, allHabits]);

  // Animate numbers on mount
  useEffect(() => {
    const duration = 900;
    const steps = 30;
    const stepTime = duration / steps;

    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      setAnimatedRate(Math.round(stats.completionRate * easeOut));
      setAnimatedCurrentStreak(Math.round(stats.currentStreak * easeOut));
      setAnimatedBestStreak(Math.round(stats.bestStreak * easeOut));

      if (step >= steps) clearInterval(timer);
    }, stepTime);

    return () => clearInterval(timer);
  }, [stats]);

  // Get days for calendar strip
  const getCalendarDays = () => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  };

  const getDayCompletionData = (date: Date): { completed: number; total: number } => {
    // Mock data - in real app, aggregate from habits
    const dayOfWeek = getDay(date);
    if (dayOfWeek === 0 || dayOfWeek === 6) return { completed: 2, total: 3 };
    return { completed: Math.floor(Math.random() * 4) + 1, total: 4 };
  };

  const handlePrevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleToggleHabit = async (habitId: string) => {
    setHabits(prev => prev.map(h => 
      h.id === habitId ? { ...h, completed: !h.completed } : h
    ));
  };

  const handleDatePickerConfirm = () => {
    const newDate = new Date(pickerYear, pickerMonth, pickerDay);
    setSelectedDate(newDate);
    setCurrentMonth(newDate);
    setIsDatePickerOpen(false);
  };

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const years = Array.from({ length: 10 }, (_, i) => 2020 + i);

  const tabs: { id: TabType; label: string }[] = [
    { id: "habits", label: "Habits" },
    { id: "diary", label: "Diary" },
    { id: "stats", label: "Stats" },
  ];

  const dayNames = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <MobileLayout>
      <div 
        className="min-h-screen pb-24"
        style={{ background: COLORS.background.gradient }}
      >
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-6">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/insights")}
              className="p-2 rounded-full"
              style={{ background: COLORS.glass.surface }}
            >
              <ArrowLeft className="w-5 h-5" style={{ color: COLORS.text.primary }} />
            </motion.button>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" style={{ color: COLORS.accent.cyan }} />
              <h1 className="text-xl font-bold" style={{ color: COLORS.text.primary }}>
                Habits Insights
              </h1>
            </div>
          </div>
        </div>

        {/* Completion Overview Card */}
        <div className="px-4 mb-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[22px] p-5"
            style={{
              background: COLORS.glass.surface,
              border: `1px solid ${COLORS.glass.border}`,
              boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs mb-1" style={{ color: COLORS.text.secondary }}>
                  Completion Rate
                </p>
                <motion.p 
                  className="text-5xl font-bold"
                  style={{ color: COLORS.text.primary }}
                >
                  {animatedRate}%
                </motion.p>
              </div>
              
              {/* Circular Progress Ring */}
              <div className="relative w-20 h-20">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    stroke="rgba(34,211,238,0.15)"
                    strokeWidth="6"
                  />
                  <motion.circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    stroke={COLORS.accent.cyan}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 34}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                    animate={{ 
                      strokeDashoffset: 2 * Math.PI * 34 * (1 - stats.completionRate / 100) 
                    }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    style={{
                      filter: `drop-shadow(0 0 8px ${COLORS.accent.cyan}40)`,
                    }}
                  />
                </svg>
                <motion.div 
                  className="absolute inset-0 flex items-center justify-center"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8, duration: 0.3 }}
                >
                  <Check className="w-8 h-8" style={{ color: COLORS.accent.cyan }} />
                </motion.div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div 
              className="h-2 rounded-full overflow-hidden mb-2"
              style={{ background: "rgba(255,255,255,0.1)" }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.completionRate}%` }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{ 
                  background: COLORS.accent.cyan,
                  boxShadow: `0 0 12px ${COLORS.accent.cyan}60`,
                }}
              />
            </div>
            <p className="text-xs" style={{ color: COLORS.text.muted }}>
              {stats.completedHabits} of {stats.totalHabits} habits completed
            </p>
          </motion.div>
        </div>

        {/* Streak Cards Row */}
        <div className="px-4 mb-5">
          <div className="grid grid-cols-2 gap-3">
            {/* Current Streak */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-[22px] p-4"
              style={{
                background: COLORS.glass.surface,
                border: `1px solid ${COLORS.glass.border}`,
              }}
            >
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ background: `${COLORS.accent.amber}20` }}
              >
                <Zap className="w-5 h-5" style={{ color: COLORS.accent.amber }} />
              </div>
              <motion.p 
                className="text-3xl font-bold mb-1"
                style={{ color: COLORS.text.primary }}
              >
                {animatedCurrentStreak}
              </motion.p>
              <p className="text-xs" style={{ color: COLORS.text.muted }}>
                Current Streak
              </p>
            </motion.div>

            {/* Best Streak */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-[22px] p-4"
              style={{
                background: COLORS.glass.surface,
                border: `1px solid ${COLORS.glass.border}`,
              }}
            >
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ background: `${COLORS.accent.mint}20` }}
              >
                <Target className="w-5 h-5" style={{ color: COLORS.accent.mint }} />
              </div>
              <motion.p 
                className="text-3xl font-bold mb-1"
                style={{ color: COLORS.text.primary }}
              >
                {animatedBestStreak}
              </motion.p>
              <p className="text-xs" style={{ color: COLORS.text.muted }}>
                Best Streak
              </p>
            </motion.div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="px-4 mb-4">
          <div 
            className="relative flex rounded-full p-1"
            style={{ background: COLORS.glass.surface }}
          >
            {/* Sliding Pill */}
            <motion.div
              className="absolute top-1 bottom-1 rounded-full"
              style={{
                background: `${COLORS.accent.cyan}20`,
                border: `1px solid ${COLORS.accent.cyan}40`,
                boxShadow: `0 0 12px ${COLORS.accent.cyan}30`,
                width: `${100 / tabs.length}%`,
              }}
              animate={{
                left: `${(tabs.findIndex(t => t.id === activeTab) / tabs.length) * 100}%`,
              }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
            
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab(tab.id)}
                className="flex-1 py-2.5 text-sm font-medium relative z-10 transition-colors"
                style={{
                  color: activeTab === tab.id ? COLORS.text.primary : COLORS.text.muted,
                }}
              >
                {tab.label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === "diary" && (
            <motion.div
              key="diary"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {/* Month Header */}
              <div className="px-4 mb-3">
                <div className="flex items-center justify-between">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={handlePrevMonth}
                    className="p-2 rounded-full"
                    style={{ background: COLORS.glass.surface }}
                  >
                    <ChevronLeft className="w-5 h-5" style={{ color: COLORS.text.primary }} />
                  </motion.button>
                  
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setPickerMonth(currentMonth.getMonth());
                      setPickerDay(selectedDate.getDate());
                      setPickerYear(currentMonth.getFullYear());
                      setIsDatePickerOpen(true);
                    }}
                    className="text-lg font-semibold"
                    style={{ color: COLORS.text.primary }}
                  >
                    {format(currentMonth, "MMMM yyyy")}
                  </motion.button>
                  
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={handleNextMonth}
                    className="p-2 rounded-full"
                    style={{ background: COLORS.glass.surface }}
                  >
                    <ChevronRight className="w-5 h-5" style={{ color: COLORS.text.primary }} />
                  </motion.button>
                </div>
              </div>

              {/* Day Names Row */}
              <div className="px-4 mb-2">
                <div className="grid grid-cols-7 gap-1">
                  {dayNames.map((day, i) => (
                    <div 
                      key={i}
                      className="text-center text-xs py-1"
                      style={{ color: COLORS.text.muted }}
                    >
                      {day}
                    </div>
                  ))}
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="px-4 mb-4">
                <div 
                  ref={calendarRef}
                  className="rounded-[22px] p-3"
                  style={{
                    background: COLORS.glass.surface,
                    border: `1px solid ${COLORS.glass.border}`,
                  }}
                >
                  <div className="grid grid-cols-7 gap-1">
                    {getCalendarDays().map((date, i) => {
                      const isSelected = isSameDay(date, selectedDate);
                      const isCurrentMonth = date.getMonth() === currentMonth.getMonth();
                      const completionData = getDayCompletionData(date);
                      const hasCompletion = completionData.completed > 0;
                      const allCompleted = completionData.completed === completionData.total;

                      return (
                        <motion.button
                          key={i}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedDate(date)}
                          className="relative aspect-square flex flex-col items-center justify-center rounded-xl transition-all"
                          style={{
                            opacity: isCurrentMonth ? 1 : 0.3,
                            background: isSelected ? `${COLORS.accent.cyan}15` : "transparent",
                            border: isSelected ? `2px solid ${COLORS.accent.cyan}` : "2px solid transparent",
                            boxShadow: isSelected ? `0 0 12px ${COLORS.accent.cyan}30` : "none",
                          }}
                        >
                          {hasCompletion && isCurrentMonth ? (
                            <Check 
                              className="w-4 h-4" 
                              style={{ 
                                color: allCompleted ? COLORS.accent.success : COLORS.accent.cyan 
                              }} 
                            />
                          ) : (
                            <span 
                              className="text-sm font-medium"
                              style={{ 
                                color: isToday(date) ? COLORS.accent.cyan : COLORS.text.primary 
                              }}
                            >
                              {date.getDate()}
                            </span>
                          )}
                          
                          {/* Dot indicators */}
                          {hasCompletion && !allCompleted && isCurrentMonth && (
                            <div className="flex gap-0.5 mt-0.5">
                              {Array.from({ length: Math.min(completionData.total - completionData.completed, 3) }).map((_, j) => (
                                <div 
                                  key={j}
                                  className="w-1 h-1 rounded-full"
                                  style={{ background: COLORS.text.muted }}
                                />
                              ))}
                            </div>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Selected Day Detail Card */}
              <div className="px-4 mb-4">
                <div 
                  className="rounded-[22px] p-4"
                  style={{
                    background: COLORS.glass.surface,
                    border: `1px solid ${COLORS.glass.border}`,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold" style={{ color: COLORS.text.primary }}>
                      {format(selectedDate, "EEEE, MMM d")}
                    </h3>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      className="text-sm font-medium px-3 py-1.5 rounded-full"
                      style={{ 
                        color: COLORS.accent.cyan,
                        background: `${COLORS.accent.cyan}15`,
                      }}
                    >
                      Add
                    </motion.button>
                  </div>

                  {habits.length > 0 ? (
                    <div className="space-y-3">
                      {habits
                        .sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1))
                        .map((habit, i) => (
                        <motion.div
                          key={habit.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-center justify-between"
                          style={{ opacity: habit.completed ? 0.6 : 1 }}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-sm" style={{ color: COLORS.text.muted }}>
                              {habit.completed_at 
                                ? format(new Date(habit.completed_at), "h:mm a")
                                : "9:00 PM"
                              }
                            </span>
                            <span className="text-sm">-</span>
                            <span 
                              className={`text-sm font-medium ${habit.completed ? "line-through" : ""}`}
                              style={{ color: COLORS.text.primary }}
                            >
                              {habit.title}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {habit.completed && (
                              <motion.span
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-xs px-2.5 py-1 rounded-full"
                                style={{
                                  background: `${COLORS.accent.mint}20`,
                                  color: COLORS.accent.mint,
                                }}
                              >
                                Completed
                              </motion.span>
                            )}
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleToggleHabit(habit.id)}
                              className="w-6 h-6 rounded-full flex items-center justify-center"
                              style={{
                                background: habit.completed ? COLORS.accent.success : "transparent",
                                border: habit.completed 
                                  ? "none" 
                                  : `2px solid ${COLORS.text.muted}`,
                              }}
                            >
                              {habit.completed && (
                                <Check className="w-3.5 h-3.5 text-black" />
                              )}
                            </motion.button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-sm mb-2" style={{ color: COLORS.text.secondary }}>
                        No habits logged for this day.
                      </p>
                      <p className="text-xs" style={{ color: COLORS.text.muted }}>
                        One step at a time.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Add Habit Completion CTA */}
              <div className="px-4">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3.5 rounded-full flex items-center justify-center gap-2"
                  style={{
                    background: COLORS.glass.surface,
                    border: `1px solid ${COLORS.glass.border}`,
                  }}
                >
                  <Plus className="w-4 h-4" style={{ color: COLORS.accent.cyan }} />
                  <span className="text-sm font-medium" style={{ color: COLORS.text.primary }}>
                    Add habit completion
                  </span>
                  <ChevronRight className="w-4 h-4" style={{ color: COLORS.text.muted }} />
                </motion.button>
              </div>
            </motion.div>
          )}

          {activeTab === "habits" && (
            <motion.div
              key="habits"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="px-4"
            >
              <div 
                className="rounded-[22px] p-4"
                style={{
                  background: COLORS.glass.surface,
                  border: `1px solid ${COLORS.glass.border}`,
                }}
              >
                <h3 className="font-semibold mb-4" style={{ color: COLORS.text.primary }}>
                  Your Habits
                </h3>
                <div className="space-y-3">
                  {["Drink water", "Meditate", "Exercise", "Read 30 mins", "Journal"].map((name, i) => (
                    <motion.div
                      key={name}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: COLORS.glass.elevated }}
                    >
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ background: `${COLORS.accent.cyan}20` }}
                      >
                        <CheckCircle2 className="w-4 h-4" style={{ color: COLORS.accent.cyan }} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium" style={{ color: COLORS.text.primary }}>
                          {name}
                        </p>
                        <p className="text-xs" style={{ color: COLORS.text.muted }}>
                          Daily
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium" style={{ color: COLORS.accent.mint }}>
                          {Math.floor(Math.random() * 30 + 70)}%
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "stats" && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="px-4 space-y-4"
            >
              {/* Weekly Trend Chart */}
              <div 
                className="rounded-[22px] p-4"
                style={{
                  background: COLORS.glass.surface,
                  border: `1px solid ${COLORS.glass.border}`,
                }}
              >
                <h3 className="font-semibold mb-4" style={{ color: COLORS.text.primary }}>
                  Weekly Completion
                </h3>
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyData}>
                      <defs>
                        <linearGradient id="habitsStatsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={COLORS.accent.cyan} stopOpacity={0.4} />
                          <stop offset="100%" stopColor={COLORS.accent.cyan} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis 
                        dataKey="week" 
                        tick={{ fill: COLORS.text.muted, fontSize: 11 }} 
                        axisLine={false} 
                        tickLine={false} 
                      />
                      <YAxis 
                        domain={[0, 100]} 
                        tick={{ fill: COLORS.text.muted, fontSize: 11 }} 
                        axisLine={false} 
                        tickLine={false}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <Tooltip
                        contentStyle={{ 
                          background: "#1a1a2e", 
                          border: `1px solid ${COLORS.glass.border}`, 
                          borderRadius: 12 
                        }}
                        labelStyle={{ color: COLORS.text.primary }}
                        formatter={(value: number) => [`${value}%`, "Completion"]}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="rate" 
                        stroke={COLORS.accent.cyan} 
                        strokeWidth={2} 
                        fill="url(#habitsStatsGrad)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Daily Completions Bar Chart */}
              <div 
                className="rounded-[22px] p-4"
                style={{
                  background: COLORS.glass.surface,
                  border: `1px solid ${COLORS.glass.border}`,
                }}
              >
                <h3 className="font-semibold mb-4" style={{ color: COLORS.text.primary }}>
                  Daily Completions
                </h3>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <XAxis 
                        dataKey="week" 
                        tick={{ fill: COLORS.text.muted, fontSize: 11 }} 
                        axisLine={false} 
                        tickLine={false} 
                      />
                      <YAxis 
                        tick={{ fill: COLORS.text.muted, fontSize: 11 }} 
                        axisLine={false} 
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{ 
                          background: "#1a1a2e", 
                          border: `1px solid ${COLORS.glass.border}`, 
                          borderRadius: 12 
                        }}
                        labelStyle={{ color: COLORS.text.primary }}
                      />
                      <Bar 
                        dataKey="completed" 
                        fill={COLORS.accent.cyan} 
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Motivation Message */}
              <div 
                className="rounded-[22px] p-4 text-center"
                style={{
                  background: COLORS.glass.surface,
                  border: `1px solid ${COLORS.glass.border}`,
                }}
              >
                <p className="text-sm" style={{ color: COLORS.text.secondary }}>
                  "Consistency beats intensity."
                </p>
                <p className="text-xs mt-1" style={{ color: COLORS.text.muted }}>
                  You're building momentum.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Action Button */}
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring" }}
          whileTap={{ scale: 0.95 }}
          className="fixed bottom-24 right-5 w-14 h-14 rounded-full flex items-center justify-center z-50"
          style={{
            background: COLORS.accent.cyan,
            boxShadow: `0 4px 20px ${COLORS.accent.cyan}60`,
          }}
        >
          <Plus className="w-6 h-6 text-black" />
        </motion.button>

        {/* Custom Date Picker Drawer */}
        <Drawer open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
          <DrawerContent 
            className="border-0"
            style={{ 
              background: COLORS.background.base,
              borderTop: `1px solid ${COLORS.glass.border}`,
            }}
          >
            <DrawerHeader className="border-b" style={{ borderColor: COLORS.glass.border }}>
              <DrawerTitle style={{ color: COLORS.text.primary }}>
                Select Date
              </DrawerTitle>
            </DrawerHeader>
            
            <div className="p-6">
              {/* Date Picker Wheels */}
              <div className="flex gap-4 justify-center mb-6">
                {/* Month Picker */}
                <div className="flex-1 max-w-[140px]">
                  <p className="text-xs text-center mb-2" style={{ color: COLORS.text.muted }}>
                    Month
                  </p>
                  <div 
                    className="h-40 overflow-y-auto rounded-xl scrollbar-hide"
                    style={{ background: COLORS.glass.surface }}
                  >
                    {months.map((month, i) => (
                      <motion.button
                        key={month}
                        onClick={() => setPickerMonth(i)}
                        className="w-full py-3 text-sm font-medium transition-all"
                        style={{
                          color: pickerMonth === i ? COLORS.accent.cyan : COLORS.text.secondary,
                          background: pickerMonth === i ? `${COLORS.accent.cyan}15` : "transparent",
                        }}
                      >
                        {month}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Day Picker */}
                <div className="w-20">
                  <p className="text-xs text-center mb-2" style={{ color: COLORS.text.muted }}>
                    Day
                  </p>
                  <div 
                    className="h-40 overflow-y-auto rounded-xl scrollbar-hide"
                    style={{ background: COLORS.glass.surface }}
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                      <motion.button
                        key={day}
                        onClick={() => setPickerDay(day)}
                        className="w-full py-3 text-sm font-medium transition-all"
                        style={{
                          color: pickerDay === day ? COLORS.accent.cyan : COLORS.text.secondary,
                          background: pickerDay === day ? `${COLORS.accent.cyan}15` : "transparent",
                        }}
                      >
                        {day}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Year Picker */}
                <div className="w-24">
                  <p className="text-xs text-center mb-2" style={{ color: COLORS.text.muted }}>
                    Year
                  </p>
                  <div 
                    className="h-40 overflow-y-auto rounded-xl scrollbar-hide"
                    style={{ background: COLORS.glass.surface }}
                  >
                    {years.map((year) => (
                      <motion.button
                        key={year}
                        onClick={() => setPickerYear(year)}
                        className="w-full py-3 text-sm font-medium transition-all"
                        style={{
                          color: pickerYear === year ? COLORS.accent.cyan : COLORS.text.secondary,
                          background: pickerYear === year ? `${COLORS.accent.cyan}15` : "transparent",
                        }}
                      >
                        {year}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setIsDatePickerOpen(false)}
                  className="flex-1 py-3.5 rounded-full text-sm font-medium"
                  style={{
                    background: COLORS.glass.surface,
                    color: COLORS.text.secondary,
                  }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleDatePickerConfirm}
                  className="flex-1 py-3.5 rounded-full text-sm font-medium"
                  style={{
                    background: COLORS.accent.cyan,
                    color: "#000",
                    boxShadow: `0 0 20px ${COLORS.accent.cyan}40`,
                  }}
                >
                  Confirm
                </motion.button>
              </div>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </MobileLayout>
  );
}
