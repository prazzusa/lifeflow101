import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import {
  ArrowLeft,
  CheckCircle2,
  Target,
  Zap,
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
  Check,
  X,
  Calendar,
  TrendingUp,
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
  isYesterday,
  getDay,
  addDays,
  differenceInDays,
  parseISO,
} from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Design System Colors
const COLORS = {
  background: {
    base: "#08131F",
    gradientTop: "#0B1E2D",
    gradientBottom: "#08131F",
    vignette: "rgba(34,211,238,0.08)",
  },
  surface: {
    card: "rgba(255,255,255,0.06)",
    elevated: "rgba(255,255,255,0.08)",
    border: "rgba(255,255,255,0.10)",
    divider: "rgba(255,255,255,0.06)",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "#B7BED6",
    muted: "#7C84A3",
  },
  accent: {
    teal: "#22D3EE",
    deepTeal: "#0891B2",
    cyan: "#2EE9FF",
    mint: "#34D399",
    success: "#4ADE80",
    amber: "#FBBF24",
  },
  shadow: "0 14px 36px rgba(0,0,0,0.45)",
};

type TimeFilter = "7D" | "30D" | "90D" | "Custom";
type ViewMode = "Insights" | "Diary";

interface Habit {
  id: string;
  title: string;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  icon: string;
  category: string;
}

interface CustomRange {
  start: Date;
  end: Date;
}

const timeFilters: { id: TimeFilter; label: string }[] = [
  { id: "7D", label: "7D" },
  { id: "30D", label: "30D" },
  { id: "90D", label: "90D" },
  { id: "Custom", label: "Custom" },
];

const getDateRange = (filter: TimeFilter, customRange?: CustomRange) => {
  const now = new Date();
  switch (filter) {
    case "7D":
      return { start: subDays(now, 7), end: now, label: "Last 7 days" };
    case "30D":
      return { start: subDays(now, 30), end: now, label: "Last 30 days" };
    case "90D":
      return { start: subDays(now, 90), end: now, label: "Last 90 days" };
    case "Custom":
      if (customRange) {
        return {
          start: customRange.start,
          end: customRange.end,
          label: `${format(customRange.start, "MMM d")} - ${format(customRange.end, "MMM d")}`,
        };
      }
      return { start: subDays(now, 30), end: now, label: "Last 30 days" };
    default:
      return { start: subDays(now, 30), end: now, label: "Last 30 days" };
  }
};

const formatDateLabel = (date: Date) => {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEE, MMM d");
};

// Animated counter component
const AnimatedCounter = ({ value, duration = 500 }: { value: number; duration?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const incrementTime = duration / Math.abs(end - start);
    const timer = setInterval(() => {
      start += end > start ? 1 : -1;
      setDisplayValue(start);
      if (start === end) clearInterval(timer);
    }, Math.max(incrementTime, 10));
    return () => clearInterval(timer);
  }, [value, duration]);

  return <>{displayValue.toLocaleString()}</>;
};

// Scroll Wheel Picker Component
const WheelPicker = ({
  items,
  selectedIndex,
  onSelect,
  itemHeight = 40,
}: {
  items: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  itemHeight?: number;
}) => {
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const scrollTop = e.currentTarget.scrollTop;
      const newIndex = Math.round(scrollTop / itemHeight);
      if (newIndex !== selectedIndex && newIndex >= 0 && newIndex < items.length) {
        onSelect(newIndex);
      }
    },
    [selectedIndex, onSelect, itemHeight, items.length]
  );

  useEffect(() => {
    const container = document.getElementById("habits-wheel-container");
    if (container) {
      container.scrollTop = selectedIndex * itemHeight;
    }
  }, []);

  return (
    <div
      id="habits-wheel-container"
      className="h-[120px] overflow-y-auto snap-y snap-mandatory scrollbar-hide"
      onScroll={handleScroll}
      style={{
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
    >
      <div style={{ height: itemHeight }} />
      {items.map((item, index) => (
        <div
          key={item}
          className="snap-center flex items-center justify-center font-medium transition-all"
          style={{
            height: itemHeight,
            color: index === selectedIndex ? COLORS.text.primary : COLORS.text.muted,
            fontSize: index === selectedIndex ? 18 : 14,
            opacity: index === selectedIndex ? 1 : 0.5,
          }}
          onClick={() => onSelect(index)}
        >
          {item}
        </div>
      ))}
      <div style={{ height: itemHeight }} />
    </div>
  );
};

// Date Picker Wheel Component
const DatePickerWheel = ({
  selectedDate,
  onDateSelect,
  onClose,
}: {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onClose: () => void;
}) => {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => (currentYear - 2 + i).toString());

  const [selectedMonth, setSelectedMonth] = useState(selectedDate.getMonth());
  const [selectedDay, setSelectedDay] = useState(selectedDate.getDate());
  const [selectedYear, setSelectedYear] = useState(selectedDate.getFullYear());

  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => (i + 1).toString());

  const handleDone = () => {
    const newDate = new Date(selectedYear, selectedMonth, Math.min(selectedDay, daysInMonth));
    onDateSelect(newDate);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="w-full max-w-md rounded-t-3xl p-6"
        style={{ background: COLORS.background.base }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <button onClick={onClose}>
            <X className="w-5 h-5" style={{ color: COLORS.text.muted }} />
          </button>
          <h3 className="text-lg font-semibold" style={{ color: COLORS.text.primary }}>
            Select Date
          </h3>
          <button onClick={handleDone}>
            <Check className="w-5 h-5" style={{ color: COLORS.accent.teal }} />
          </button>
        </div>

        <div
          className="relative rounded-2xl p-4"
          style={{ background: COLORS.surface.card }}
        >
          <div
            className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-10 rounded-xl pointer-events-none"
            style={{
              background: `linear-gradient(135deg, ${COLORS.accent.teal}20, ${COLORS.accent.deepTeal}20)`,
              border: `1px solid ${COLORS.accent.teal}40`,
            }}
          />

          <div className="grid grid-cols-3 gap-4">
            <div className="relative">
              <WheelPicker
                items={months}
                selectedIndex={selectedMonth}
                onSelect={setSelectedMonth}
              />
            </div>
            <div className="relative">
              <WheelPicker
                items={days}
                selectedIndex={selectedDay - 1}
                onSelect={(i) => setSelectedDay(i + 1)}
              />
            </div>
            <div className="relative">
              <WheelPicker
                items={years}
                selectedIndex={years.indexOf(selectedYear.toString())}
                onSelect={(i) => setSelectedYear(parseInt(years[i]))}
              />
            </div>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleDone}
          className="w-full mt-6 py-3 rounded-xl font-medium"
          style={{
            background: `linear-gradient(135deg, ${COLORS.accent.teal}, ${COLORS.accent.deepTeal})`,
            color: COLORS.background.base,
          }}
        >
          Done
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

// Custom Range Picker Component
const CustomRangePicker = ({
  onApply,
  onClose,
  initialRange,
}: {
  onApply: (range: CustomRange) => void;
  onClose: () => void;
  initialRange?: CustomRange;
}) => {
  const [startDate, setStartDate] = useState(initialRange?.start || subDays(new Date(), 30));
  const [endDate, setEndDate] = useState(initialRange?.end || new Date());
  const [pickingStart, setPickingStart] = useState(false);
  const [pickingEnd, setPickingEnd] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end justify-center"
        style={{ background: "rgba(0,0,0,0.5)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="w-full max-w-md rounded-t-3xl p-6"
          style={{ background: COLORS.background.base }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <button onClick={onClose}>
              <X className="w-5 h-5" style={{ color: COLORS.text.muted }} />
            </button>
            <h3 className="text-lg font-semibold" style={{ color: COLORS.text.primary }}>
              Select Date Range
            </h3>
            <div className="w-5" />
          </div>

          <div className="space-y-4">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setPickingStart(true)}
              className="w-full p-4 rounded-xl flex items-center justify-between"
              style={{
                background: COLORS.surface.card,
                border: `1px solid ${COLORS.surface.border}`,
              }}
            >
              <span style={{ color: COLORS.text.muted }}>Start Date</span>
              <span style={{ color: COLORS.text.primary }}>{format(startDate, "MMM d, yyyy")}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setPickingEnd(true)}
              className="w-full p-4 rounded-xl flex items-center justify-between"
              style={{
                background: COLORS.surface.card,
                border: `1px solid ${COLORS.surface.border}`,
              }}
            >
              <span style={{ color: COLORS.text.muted }}>End Date</span>
              <span style={{ color: COLORS.text.primary }}>{format(endDate, "MMM d, yyyy")}</span>
            </motion.button>
          </div>

          <div className="flex gap-3 mt-6">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onClose}
              className="flex-1 py-3 rounded-xl font-medium"
              style={{
                background: COLORS.surface.card,
                color: COLORS.text.secondary,
              }}
            >
              Cancel
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => onApply({ start: startDate, end: endDate })}
              className="flex-1 py-3 rounded-xl font-medium"
              style={{
                background: `linear-gradient(135deg, ${COLORS.accent.teal}, ${COLORS.accent.deepTeal})`,
                color: COLORS.background.base,
              }}
            >
              Apply
            </motion.button>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {pickingStart && (
          <DatePickerWheel
            selectedDate={startDate}
            onDateSelect={(d) => {
              setStartDate(d);
              setPickingStart(false);
            }}
            onClose={() => setPickingStart(false)}
          />
        )}
        {pickingEnd && (
          <DatePickerWheel
            selectedDate={endDate}
            onDateSelect={(d) => {
              setEndDate(d);
              setPickingEnd(false);
            }}
            onClose={() => setPickingEnd(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

// Today Summary Card Component
const TodaySummaryCard = ({ habits, allHabits }: { habits: Habit[]; allHabits: Habit[] }) => {
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todayHabits = allHabits.filter(h =>
    h.completed_at?.startsWith(todayStr) || h.created_at.startsWith(todayStr)
  );
  
  const completed = todayHabits.filter(h => h.completed).length;
  const total = allHabits.length || 1;
  const remaining = total - completed;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-4 mb-4 rounded-2xl p-4"
      style={{
        background: COLORS.surface.elevated,
        border: `1px solid ${COLORS.surface.border}`,
        boxShadow: COLORS.shadow,
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold" style={{ color: COLORS.text.primary }}>
          Today's Summary
        </h3>
        <span className="text-xs px-2 py-1 rounded-full" style={{
          background: COLORS.surface.card,
          color: COLORS.text.muted
        }}>
          {format(new Date(), "MMM d")}
        </span>
      </div>

      <div
        className="flex items-center justify-between rounded-xl p-3"
        style={{ background: COLORS.surface.card }}
      >
        <div className="text-center flex-1">
          <p className="text-xl font-bold" style={{ color: COLORS.text.secondary }}>
            {total}
          </p>
          <p className="text-[10px]" style={{ color: COLORS.text.muted }}>Total</p>
        </div>
        <span style={{ color: COLORS.text.muted }}>−</span>
        <div className="text-center flex-1">
          <p className="text-xl font-bold" style={{ color: COLORS.accent.mint }}>
            <AnimatedCounter value={completed} />
          </p>
          <p className="text-[10px] flex items-center justify-center gap-1" style={{ color: COLORS.accent.mint }}>
            <Check className="w-2.5 h-2.5" /> Done
          </p>
        </div>
        <span style={{ color: COLORS.text.muted }}>=</span>
        <div className="text-center flex-1">
          <p className="text-xl font-bold" style={{ color: COLORS.accent.amber }}>
            <AnimatedCounter value={remaining} />
          </p>
          <p className="text-[10px]" style={{ color: COLORS.accent.amber }}>Remaining</p>
        </div>
      </div>
    </motion.div>
  );
};

export default function HabitsDetailPage() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>("Insights");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("30D");
  const [customRange, setCustomRange] = useState<CustomRange | undefined>();
  const [selectedDate, setSelectedDate] = useState(subDays(new Date(), 1));
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [showDiaryDatePicker, setShowDiaryDatePicker] = useState(false);
  const [allHabits, setAllHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const { start, end } = getDateRange(timeFilter, customRange);

  // Fetch all habits
  useEffect(() => {
    const fetchAllHabits = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", session.session.user.id)
        .order("created_at", { ascending: false });

      setAllHabits(data || []);
      setLoading(false);
    };
    fetchAllHabits();
  }, []);

  // Stats for Insights view
  const stats = useMemo(() => {
    const completed = allHabits.filter(h => h.completed).length;
    const total = allHabits.length || 1;
    const completionRate = Math.round((completed / total) * 100);

    // Mock streak data - in real app, calculate from history
    const currentStreak = 5;
    const bestStreak = 12;

    return {
      totalHabits: total,
      completedHabits: completed,
      completionRate,
      currentStreak,
      bestStreak,
    };
  }, [allHabits]);

  // Diary: habits for selected date
  const diaryHabits = useMemo(() => {
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    const filtered = allHabits.filter(h =>
      h.created_at.startsWith(dateStr) ||
      (h.completed_at && h.completed_at.startsWith(dateStr))
    );

    // Demo data if no habits for this date
    if (filtered.length === 0) {
      return [
        { id: "1", title: "Drink water", completed: true, completed_at: `${dateStr}T07:00:00`, created_at: dateStr, icon: "💧", category: "health" },
        { id: "2", title: "Meditate", completed: true, completed_at: `${dateStr}T09:00:00`, created_at: dateStr, icon: "🧘", category: "mindfulness" },
        { id: "3", title: "Journal", completed: false, completed_at: null, created_at: dateStr, icon: "📝", category: "reflection" },
      ];
    }
    return filtered;
  }, [allHabits, selectedDate]);

  // Chart data for completion trend
  const chartData = useMemo(() => {
    const days = Math.min(differenceInDays(end, start) + 1, 30);
    const data = [];
    for (let i = 0; i < days; i++) {
      const d = subDays(end, days - 1 - i);
      // Mock completion rate - in real app, calculate from history
      const rate = Math.floor(Math.random() * 40) + 50;
      data.push({ day: format(d, "MMM d"), rate, completed: Math.floor(rate / 10) });
    }
    return data;
  }, [start, end, timeFilter]);

  // Category distribution for pie chart
  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    allHabits.forEach(h => {
      const cat = h.category || "Other";
      categories[cat] = (categories[cat] || 0) + 1;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [allHabits]);

  const PIE_COLORS = [COLORS.accent.teal, COLORS.accent.mint, COLORS.accent.amber, COLORS.accent.cyan];

  const navigateDate = (direction: "prev" | "next") => {
    setSelectedDate((prev) => (direction === "prev" ? subDays(prev, 1) : addDays(prev, 1)));
  };

  const handleCustomRangeApply = (range: CustomRange) => {
    setCustomRange(range);
    setTimeFilter("Custom");
    setShowCustomDatePicker(false);
  };

  const handleToggleHabit = async (habitId: string) => {
    setAllHabits(prev => prev.map(h =>
      h.id === habitId ? { ...h, completed: !h.completed } : h
    ));
  };

  // Calendar helpers
  const dayNames = ["S", "M", "T", "W", "T", "F", "S"];

  const getCalendarDays = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  };

  const getDayCompletionData = (date: Date): { completed: number; total: number } => {
    const dayOfWeek = getDay(date);
    if (dayOfWeek === 0 || dayOfWeek === 6) return { completed: 2, total: 3 };
    return { completed: Math.floor(Math.random() * 4) + 1, total: 4 };
  };

  return (
    <MobileLayout>
      <div
        className="min-h-screen pb-24"
        style={{
          background: `linear-gradient(to bottom, ${COLORS.background.gradientTop}, ${COLORS.background.base})`,
        }}
      >
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate("/insights")}
                className="p-2 rounded-full"
                style={{ background: COLORS.surface.card }}
              >
                <ArrowLeft className="w-5 h-5" style={{ color: COLORS.text.primary }} />
              </motion.button>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" style={{ color: COLORS.accent.mint }} />
                <h1 className="text-xl font-bold" style={{ color: COLORS.text.primary }}>
                  Habits
                </h1>
              </div>
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/add-habit")}
              className="p-2 rounded-full"
              style={{ background: COLORS.surface.card }}
            >
              <Plus className="w-5 h-5" style={{ color: COLORS.accent.mint }} />
            </motion.button>
          </div>
        </div>

        {/* Today Summary Card - Always visible */}
        <TodaySummaryCard habits={diaryHabits} allHabits={allHabits} />

        {/* Mode Switch */}
        <div className="px-5 pb-4">
          <div
            className="flex rounded-full p-1"
            style={{ background: COLORS.surface.card }}
          >
            {(["Insights", "Diary"] as ViewMode[]).map((mode) => (
              <motion.button
                key={mode}
                whileTap={{ scale: 0.97 }}
                onClick={() => setViewMode(mode)}
                className="flex-1 py-2.5 rounded-full text-sm font-medium transition-all"
                style={{
                  background:
                    viewMode === mode
                      ? `linear-gradient(135deg, ${COLORS.accent.mint}, ${COLORS.accent.teal})`
                      : "transparent",
                  color: viewMode === mode ? COLORS.background.base : COLORS.text.muted,
                }}
              >
                {mode}
              </motion.button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {viewMode === "Insights" ? (
            <motion.div
              key="insights"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.18 }}
            >
              {/* Time Filter Pills */}
              <div className="px-5 mb-6">
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {timeFilters.map((f) => (
                    <motion.button
                      key={f.id}
                      whileTap={{ scale: 1.03 }}
                      onClick={() => {
                        if (f.id === "Custom") {
                          setShowCustomDatePicker(true);
                        } else {
                          setTimeFilter(f.id);
                          setCustomRange(undefined);
                        }
                      }}
                      className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all"
                      style={{
                        background:
                          timeFilter === f.id
                            ? `linear-gradient(135deg, ${COLORS.accent.mint}, ${COLORS.accent.teal})`
                            : COLORS.surface.card,
                        color: timeFilter === f.id ? COLORS.background.base : COLORS.text.secondary,
                        boxShadow:
                          timeFilter === f.id
                            ? `0 0 20px ${COLORS.background.vignette}`
                            : "none",
                      }}
                    >
                      {f.id === "Custom" && customRange
                        ? `${format(customRange.start, "MMM d")} - ${format(customRange.end, "MMM d")}`
                        : f.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="px-4 mb-6">
                <div className="grid grid-cols-2 gap-3">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl p-4"
                    style={{
                      background: COLORS.surface.elevated,
                      border: `1px solid ${COLORS.surface.border}`,
                    }}
                  >
                    <CheckCircle2 className="w-5 h-5 mb-2" style={{ color: COLORS.accent.mint }} />
                    <p className="text-2xl font-bold" style={{ color: COLORS.text.primary }}>
                      <AnimatedCounter value={stats.completedHabits} />/{stats.totalHabits}
                    </p>
                    <p className="text-xs" style={{ color: COLORS.text.muted }}>Completed</p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                    className="rounded-2xl p-4"
                    style={{
                      background: COLORS.surface.elevated,
                      border: `1px solid ${COLORS.surface.border}`,
                    }}
                  >
                    <TrendingUp className="w-5 h-5 mb-2" style={{ color: COLORS.accent.teal }} />
                    <p className="text-2xl font-bold" style={{ color: COLORS.text.primary }}>
                      <AnimatedCounter value={stats.completionRate} />%
                    </p>
                    <p className="text-xs" style={{ color: COLORS.text.muted }}>Completion Rate</p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="rounded-2xl p-4"
                    style={{
                      background: COLORS.surface.elevated,
                      border: `1px solid ${COLORS.surface.border}`,
                    }}
                  >
                    <Zap className="w-5 h-5 mb-2" style={{ color: COLORS.accent.amber }} />
                    <p className="text-2xl font-bold" style={{ color: COLORS.text.primary }}>
                      <AnimatedCounter value={stats.currentStreak} />
                    </p>
                    <p className="text-xs" style={{ color: COLORS.text.muted }}>Current Streak</p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="rounded-2xl p-4"
                    style={{
                      background: COLORS.surface.elevated,
                      border: `1px solid ${COLORS.surface.border}`,
                    }}
                  >
                    <Target className="w-5 h-5 mb-2" style={{ color: COLORS.accent.cyan }} />
                    <p className="text-2xl font-bold" style={{ color: COLORS.text.primary }}>
                      <AnimatedCounter value={stats.bestStreak} />
                    </p>
                    <p className="text-xs" style={{ color: COLORS.text.muted }}>Best Streak</p>
                  </motion.div>
                </div>
              </div>

              {/* Completion Trend Chart */}
              {chartData.length > 0 && (
                <div className="px-4 mb-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="rounded-2xl p-4"
                    style={{
                      background: COLORS.surface.elevated,
                      border: `1px solid ${COLORS.surface.border}`,
                    }}
                  >
                    <h3 className="text-sm font-semibold mb-4" style={{ color: COLORS.text.primary }}>
                      Completion Trend
                    </h3>
                    <div className="h-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="habitsTrendGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={COLORS.accent.mint} stopOpacity={0.5} />
                              <stop offset="100%" stopColor={COLORS.accent.mint} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <XAxis
                            dataKey="day"
                            tick={{ fill: COLORS.text.muted, fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                            interval="preserveStartEnd"
                          />
                          <YAxis
                            domain={[0, 100]}
                            tick={{ fill: COLORS.text.muted, fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v) => `${v}%`}
                          />
                          <Tooltip
                            contentStyle={{
                              background: COLORS.background.base,
                              border: `1px solid ${COLORS.surface.border}`,
                              borderRadius: 12,
                            }}
                            labelStyle={{ color: COLORS.text.primary }}
                            formatter={(value: number) => [`${value}%`, "Completion"]}
                          />
                          <Area
                            type="monotone"
                            dataKey="rate"
                            stroke={COLORS.accent.mint}
                            strokeWidth={2}
                            fill="url(#habitsTrendGrad)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Category Distribution */}
              {categoryData.length > 0 && (
                <div className="px-4 mb-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="rounded-2xl p-4"
                    style={{
                      background: COLORS.surface.elevated,
                      border: `1px solid ${COLORS.surface.border}`,
                    }}
                  >
                    <h3 className="text-sm font-semibold mb-4" style={{ color: COLORS.text.primary }}>
                      Habit Categories
                    </h3>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-24">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryData}
                              cx="50%"
                              cy="50%"
                              innerRadius={25}
                              outerRadius={40}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {categoryData.map((_, index) => (
                                <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex-1 space-y-2">
                        {categoryData.map((cat, index) => (
                          <div key={cat.name} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ background: PIE_COLORS[index % PIE_COLORS.length] }}
                              />
                              <span className="text-xs capitalize" style={{ color: COLORS.text.secondary }}>
                                {cat.name}
                              </span>
                            </div>
                            <span className="text-xs font-medium" style={{ color: COLORS.text.primary }}>
                              {cat.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="diary"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.18 }}
            >
              {/* Date Navigator */}
              <div className="px-5 mb-4">
                <div
                  className="flex items-center justify-between rounded-xl p-3"
                  style={{ background: COLORS.surface.card }}
                >
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigateDate("prev")}
                    className="p-2 rounded-full"
                    style={{ background: COLORS.surface.elevated }}
                  >
                    <ChevronLeft className="w-4 h-4" style={{ color: COLORS.text.primary }} />
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowDiaryDatePicker(true)}
                    className="flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4" style={{ color: COLORS.accent.mint }} />
                    <span className="font-semibold" style={{ color: COLORS.text.primary }}>
                      {formatDateLabel(selectedDate)}
                    </span>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigateDate("next")}
                    className="p-2 rounded-full"
                    style={{ background: COLORS.surface.elevated }}
                  >
                    <ChevronRight className="w-4 h-4" style={{ color: COLORS.text.primary }} />
                  </motion.button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="px-4 mb-4">
                {/* Month Header */}
                <div className="flex items-center justify-between mb-3">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="p-2 rounded-full"
                    style={{ background: COLORS.surface.card }}
                  >
                    <ChevronLeft className="w-4 h-4" style={{ color: COLORS.text.primary }} />
                  </motion.button>

                  <span className="font-semibold" style={{ color: COLORS.text.primary }}>
                    {format(currentMonth, "MMMM yyyy")}
                  </span>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="p-2 rounded-full"
                    style={{ background: COLORS.surface.card }}
                  >
                    <ChevronRight className="w-4 h-4" style={{ color: COLORS.text.primary }} />
                  </motion.button>
                </div>

                {/* Day Names */}
                <div className="grid grid-cols-7 gap-1 mb-2">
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

                {/* Calendar */}
                <div
                  className="rounded-2xl p-3"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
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
                            background: isSelected ? `${COLORS.accent.mint}15` : "transparent",
                            border: isSelected ? `2px solid ${COLORS.accent.mint}` : "2px solid transparent",
                            boxShadow: isSelected ? `0 0 12px ${COLORS.accent.mint}30` : "none",
                          }}
                        >
                          {hasCompletion && isCurrentMonth ? (
                            <Check
                              className="w-4 h-4"
                              style={{
                                color: allCompleted ? COLORS.accent.success : COLORS.accent.mint
                              }}
                            />
                          ) : (
                            <span
                              className="text-sm font-medium"
                              style={{
                                color: isToday(date) ? COLORS.accent.mint : COLORS.text.primary
                              }}
                            >
                              {date.getDate()}
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Selected Day Habits */}
              <div className="px-4 mb-4">
                <div
                  className="rounded-2xl p-4"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold" style={{ color: COLORS.text.primary }}>
                      {format(selectedDate, "EEEE, MMM d")}
                    </h3>
                    <span
                      className="text-xs px-2 py-1 rounded-full"
                      style={{
                        background: `${COLORS.accent.mint}20`,
                        color: COLORS.accent.mint,
                      }}
                    >
                      {diaryHabits.filter(h => h.completed).length}/{diaryHabits.length} done
                    </span>
                  </div>

                  {diaryHabits.length > 0 ? (
                    <div className="space-y-3">
                      {diaryHabits
                        .sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1))
                        .map((habit, i) => (
                          <motion.div
                            key={habit.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="flex items-center justify-between p-3 rounded-xl"
                            style={{
                              background: COLORS.surface.elevated,
                              opacity: habit.completed ? 0.7 : 1,
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-lg">{habit.icon}</span>
                              <div>
                                <p
                                  className={`text-sm font-medium ${habit.completed ? "line-through" : ""}`}
                                  style={{ color: COLORS.text.primary }}
                                >
                                  {habit.title}
                                </p>
                                {habit.completed_at && (
                                  <p className="text-xs" style={{ color: COLORS.text.muted }}>
                                    {format(new Date(habit.completed_at), "h:mm a")}
                                  </p>
                                )}
                              </div>
                            </div>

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
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Action Button */}
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring" }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/add-habit")}
          className="fixed bottom-24 right-5 w-14 h-14 rounded-full flex items-center justify-center z-50"
          style={{
            background: COLORS.accent.mint,
            boxShadow: `0 4px 20px ${COLORS.accent.mint}60`,
          }}
        >
          <Plus className="w-6 h-6 text-black" />
        </motion.button>

        {/* Custom Date Picker Modals */}
        <AnimatePresence>
          {showCustomDatePicker && (
            <CustomRangePicker
              onApply={handleCustomRangeApply}
              onClose={() => setShowCustomDatePicker(false)}
              initialRange={customRange}
            />
          )}
          {showDiaryDatePicker && (
            <DatePickerWheel
              selectedDate={selectedDate}
              onDateSelect={(d) => {
                setSelectedDate(d);
                setCurrentMonth(d);
                setShowDiaryDatePicker(false);
              }}
              onClose={() => setShowDiaryDatePicker(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </MobileLayout>
  );
}
