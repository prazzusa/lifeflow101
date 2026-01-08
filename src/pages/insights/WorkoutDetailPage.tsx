import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import {
  ArrowLeft,
  Activity,
  Flame,
  Clock,
  ChevronLeft,
  ChevronRight,
  Plus,
  MoreHorizontal,
  Dumbbell,
  Bike,
  Search,
  Calendar,
  X,
  Check,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import {
  format,
  subDays,
  startOfYear,
  differenceInDays,
  addDays,
  isToday,
  isYesterday,
  parseISO,
  startOfDay,
} from "date-fns";
import { Sheet, SheetContent } from "@/components/ui/sheet";

// Design tokens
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
    green: "#2ED573",
    amber: "#FFC857",
  },
  shadow: "0 14px 36px rgba(0,0,0,0.45)",
};

type TimeFilter = "7D" | "30D" | "90D" | "YTD" | "1Y" | "Custom";
type ViewMode = "Insights" | "Diary";

interface Workout {
  id: string;
  exercise_name: string;
  workout_type: string;
  workout_date: string;
  duration_minutes: number | null;
  calories: number | null;
  sets: number | null;
  reps: number | null;
  weight_value: number | null;
  weight_unit: string | null;
  created_at: string;
}

interface CustomRange {
  start: Date;
  end: Date;
}

const timeFilters: { id: TimeFilter; label: string }[] = [
  { id: "7D", label: "7D" },
  { id: "30D", label: "30D" },
  { id: "90D", label: "90D" },
  { id: "YTD", label: "YTD" },
  { id: "1Y", label: "1Y" },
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
    case "YTD":
      return { start: startOfYear(now), end: now, label: "Year to date" };
    case "1Y":
      return { start: subDays(now, 365), end: now, label: "Last year" };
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
  const containerRef = useState<HTMLDivElement | null>(null);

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
    const container = document.getElementById("wheel-container");
    if (container) {
      container.scrollTop = selectedIndex * itemHeight;
    }
  }, []);

  return (
    <div
      id="wheel-container"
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
          {/* Selection indicator */}
          <div
            className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-10 rounded-xl pointer-events-none"
            style={{
              background: `linear-gradient(135deg, ${COLORS.accent.teal}20, ${COLORS.accent.deepTeal}20)`,
              border: `1px solid ${COLORS.accent.teal}40`,
            }}
          />

          <div className="grid grid-cols-3 gap-4">
            {/* Month */}
            <div className="relative">
              <WheelPicker
                items={months}
                selectedIndex={selectedMonth}
                onSelect={setSelectedMonth}
              />
            </div>

            {/* Day */}
            <div className="relative">
              <WheelPicker
                items={days}
                selectedIndex={selectedDay - 1}
                onSelect={(i) => setSelectedDay(i + 1)}
              />
            </div>

            {/* Year */}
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
            {/* Start Date */}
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

            {/* End Date */}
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
const TodaySummaryCard = ({ workouts }: { workouts: Workout[] }) => {
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todayWorkouts = workouts.filter((w) => w.workout_date === todayStr);
  
  const cardioCalories = todayWorkouts
    .filter((w) => w.workout_type === "cardio")
    .reduce((sum, w) => sum + (w.calories || 0), 0);
  
  const strengthCalories = todayWorkouts
    .filter((w) => w.workout_type === "strength")
    .reduce((sum, w) => sum + (w.calories || 0), 0);
  
  const total = cardioCalories + strengthCalories;
  const goal = 500;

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
            {goal}
          </p>
          <p className="text-[10px]" style={{ color: COLORS.text.muted }}>Goal</p>
        </div>
        <span style={{ color: COLORS.text.muted }}>+</span>
        <div className="text-center flex-1">
          <p className="text-xl font-bold" style={{ color: COLORS.accent.cyan }}>
            <AnimatedCounter value={cardioCalories} />
          </p>
          <p className="text-[10px] flex items-center justify-center gap-1" style={{ color: COLORS.accent.cyan }}>
            <Bike className="w-2.5 h-2.5" /> Cardio
          </p>
        </div>
        <span style={{ color: COLORS.text.muted }}>+</span>
        <div className="text-center flex-1">
          <p className="text-xl font-bold" style={{ color: COLORS.accent.green }}>
            <AnimatedCounter value={strengthCalories} />
          </p>
          <p className="text-[10px] flex items-center justify-center gap-1" style={{ color: COLORS.accent.green }}>
            <Dumbbell className="w-2.5 h-2.5" /> Strength
          </p>
        </div>
        <span style={{ color: COLORS.text.muted }}>=</span>
        <div className="text-center flex-1">
          <p className="text-xl font-bold" style={{ color: COLORS.accent.teal }}>
            <AnimatedCounter value={total} />
          </p>
          <p className="text-[10px]" style={{ color: COLORS.accent.teal }}>Total</p>
        </div>
      </div>
    </motion.div>
  );
};

// Diary Summary Card Component
const DiarySummaryCard = ({ workouts, selectedDate }: { workouts: Workout[]; selectedDate: Date }) => {
  const dateStr = format(selectedDate, "yyyy-MM-dd");
  const dayWorkouts = workouts.filter((w) => w.workout_date === dateStr);
  
  const cardioCalories = dayWorkouts
    .filter((w) => w.workout_type === "cardio")
    .reduce((sum, w) => sum + (w.calories || 0), 0);
  
  const strengthCalories = dayWorkouts
    .filter((w) => w.workout_type === "strength")
    .reduce((sum, w) => sum + (w.calories || 0), 0);
  
  const total = cardioCalories + strengthCalories;
  const goal = 500;

  return (
    <div
      className="mx-4 mb-4 flex items-center justify-between rounded-xl p-3"
      style={{ background: COLORS.surface.card }}
    >
      <div className="text-center flex-1">
        <p className="text-lg font-bold" style={{ color: COLORS.text.secondary }}>{goal}</p>
        <p className="text-[10px]" style={{ color: COLORS.text.muted }}>Goal</p>
      </div>
      <span style={{ color: COLORS.text.muted }}>+</span>
      <div className="text-center flex-1">
        <p className="text-lg font-bold" style={{ color: COLORS.accent.cyan }}>
          <AnimatedCounter value={cardioCalories} />
        </p>
        <p className="text-[10px] flex items-center justify-center gap-1" style={{ color: COLORS.accent.cyan }}>
          <Bike className="w-2.5 h-2.5" /> Cardio
        </p>
      </div>
      <span style={{ color: COLORS.text.muted }}>+</span>
      <div className="text-center flex-1">
        <p className="text-lg font-bold" style={{ color: COLORS.accent.green }}>
          <AnimatedCounter value={strengthCalories} />
        </p>
        <p className="text-[10px] flex items-center justify-center gap-1" style={{ color: COLORS.accent.green }}>
          <Dumbbell className="w-2.5 h-2.5" /> Strength
        </p>
      </div>
      <span style={{ color: COLORS.text.muted }}>=</span>
      <div className="text-center flex-1">
        <p className="text-lg font-bold" style={{ color: COLORS.accent.teal }}>
          <AnimatedCounter value={total} />
        </p>
        <p className="text-[10px]" style={{ color: COLORS.accent.teal }}>Total</p>
      </div>
    </div>
  );
};

export default function WorkoutDetailPage() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>("Insights");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("30D");
  const [customRange, setCustomRange] = useState<CustomRange | undefined>();
  const [selectedDate, setSelectedDate] = useState(subDays(new Date(), 1)); // Default to yesterday
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [showDiaryDatePicker, setShowDiaryDatePicker] = useState(false);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [allWorkouts, setAllWorkouts] = useState<Workout[]>([]); // For today summary
  const [loading, setLoading] = useState(true);

  const { start, end, label: rangeLabel } = getDateRange(timeFilter, customRange);

  // Fetch all workouts for today summary (always needed)
  useEffect(() => {
    const fetchAllWorkouts = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data } = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("workout_date", format(subDays(new Date(), 365), "yyyy-MM-dd"))
        .order("workout_date", { ascending: false });

      setAllWorkouts(data || []);
    };
    fetchAllWorkouts();
  }, []);

  // Fetch workouts in selected range
  useEffect(() => {
    const fetchWorkouts = async () => {
      setLoading(true);
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("workout_date", format(start, "yyyy-MM-dd"))
        .lte("workout_date", format(end, "yyyy-MM-dd"))
        .order("workout_date", { ascending: false });

      setWorkouts(data || []);
      setLoading(false);
    };
    fetchWorkouts();
  }, [timeFilter, customRange, start, end]);

  // Summary stats for Insights
  const stats = useMemo(() => {
    const cardioWorkouts = workouts.filter((w) => w.workout_type === "cardio");
    const strengthWorkouts = workouts.filter((w) => w.workout_type === "strength");

    const totalCalories = workouts.reduce((sum, w) => sum + (w.calories || 0), 0);
    const cardioCalories = cardioWorkouts.reduce((sum, w) => sum + (w.calories || 0), 0);
    const strengthCalories = strengthWorkouts.reduce((sum, w) => sum + (w.calories || 0), 0);
    const totalDuration = workouts.reduce((sum, w) => sum + (w.duration_minutes || 0), 0);

    return {
      totalWorkouts: workouts.length,
      totalCalories,
      cardioCalories,
      strengthCalories,
      totalDuration,
      avgCalories: workouts.length > 0 ? Math.round(totalCalories / workouts.length) : 0,
      goal: 500,
    };
  }, [workouts]);

  // Diary: workouts for selected date
  const diaryWorkouts = useMemo(() => {
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    return allWorkouts.filter((w) => w.workout_date === dateStr);
  }, [allWorkouts, selectedDate]);

  const cardioForDay = diaryWorkouts.filter((w) => w.workout_type === "cardio");
  const strengthForDay = diaryWorkouts.filter((w) => w.workout_type === "strength");

  // Chart data
  const chartData = useMemo(() => {
    const days = Math.min(differenceInDays(end, start) + 1, 30);
    const dailyMap: Record<string, number> = {};
    for (let i = 0; i < days; i++) {
      const d = subDays(end, i);
      dailyMap[format(d, "MMM d")] = 0;
    }
    workouts.forEach((w) => {
      const key = format(parseISO(w.workout_date), "MMM d");
      if (dailyMap[key] !== undefined) {
        dailyMap[key] += w.calories || 0;
      }
    });
    return Object.entries(dailyMap)
      .reverse()
      .map(([day, calories]) => ({ day, calories }));
  }, [workouts, start, end]);

  const navigateDate = (direction: "prev" | "next") => {
    setSelectedDate((prev) => (direction === "prev" ? subDays(prev, 1) : addDays(prev, 1)));
  };

  const handleCustomRangeApply = (range: CustomRange) => {
    setCustomRange(range);
    setTimeFilter("Custom");
    setShowCustomDatePicker(false);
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
              <h1 className="text-xl font-bold" style={{ color: COLORS.text.primary }}>
                Workout
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-full"
                style={{ background: COLORS.surface.card }}
              >
                <Search className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate("/log-workout")}
                className="p-2 rounded-full"
                style={{ background: COLORS.surface.card }}
              >
                <Plus className="w-5 h-5" style={{ color: COLORS.accent.teal }} />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Today Summary Card - Always visible */}
        <TodaySummaryCard workouts={allWorkouts} />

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
                      ? `linear-gradient(135deg, ${COLORS.accent.teal}, ${COLORS.accent.deepTeal})`
                      : "transparent",
                  color: viewMode === mode ? COLORS.text.primary : COLORS.text.muted,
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
                            ? `linear-gradient(135deg, ${COLORS.accent.teal}, ${COLORS.accent.deepTeal})`
                            : COLORS.surface.card,
                        color: timeFilter === f.id ? COLORS.text.primary : COLORS.text.secondary,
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

              {/* Summary Hero Card */}
              <div className="px-4 mb-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl p-5"
                  style={{
                    background: COLORS.surface.elevated,
                    border: `1px solid ${COLORS.surface.border}`,
                    boxShadow: COLORS.shadow,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-bold" style={{ color: COLORS.text.primary }}>
                        Workout Summary
                      </h2>
                      <p className="text-xs" style={{ color: COLORS.text.muted }}>
                        {rangeLabel}
                      </p>
                    </div>
                  </div>

                  {workouts.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-sm mb-2" style={{ color: COLORS.text.muted }}>
                        No workouts yet
                      </p>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate("/log-workout")}
                        className="text-sm font-medium"
                        style={{ color: COLORS.accent.teal }}
                      >
                        Log your first workout
                      </motion.button>
                    </div>
                  ) : (
                    <>
                      {/* Summary Equation */}
                      <div
                        className="flex items-center justify-between rounded-xl p-4 mb-4"
                        style={{ background: COLORS.surface.card }}
                      >
                        <div className="text-center">
                          <p className="text-2xl font-bold" style={{ color: COLORS.text.primary }}>
                            {stats.goal}
                          </p>
                          <p className="text-xs" style={{ color: COLORS.text.muted }}>Goal</p>
                        </div>
                        <span style={{ color: COLORS.text.muted }}>+</span>
                        <div className="text-center">
                          <p className="text-2xl font-bold" style={{ color: COLORS.accent.cyan }}>
                            <AnimatedCounter value={stats.cardioCalories} />
                          </p>
                          <p className="text-xs flex items-center gap-1" style={{ color: COLORS.accent.cyan }}>
                            <Bike className="w-3 h-3" /> Cardio
                          </p>
                        </div>
                        <span style={{ color: COLORS.text.muted }}>+</span>
                        <div className="text-center">
                          <p className="text-2xl font-bold" style={{ color: COLORS.accent.green }}>
                            <AnimatedCounter value={stats.strengthCalories} />
                          </p>
                          <p className="text-xs flex items-center gap-1" style={{ color: COLORS.accent.green }}>
                            <Dumbbell className="w-3 h-3" /> Strength
                          </p>
                        </div>
                        <span style={{ color: COLORS.text.muted }}>=</span>
                        <div className="text-center">
                          <p className="text-2xl font-bold" style={{ color: COLORS.accent.teal }}>
                            <AnimatedCounter value={stats.totalCalories} />
                          </p>
                          <p className="text-xs" style={{ color: COLORS.accent.teal }}>Total</p>
                        </div>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-3">
                        <div
                          className="rounded-xl p-3"
                          style={{
                            background: COLORS.surface.card,
                            borderLeft: `3px solid ${COLORS.accent.teal}`,
                          }}
                        >
                          <Activity className="w-4 h-4 mb-1" style={{ color: COLORS.accent.teal }} />
                          <p className="text-lg font-bold" style={{ color: COLORS.text.primary }}>
                            <AnimatedCounter value={stats.totalWorkouts} />
                          </p>
                          <p className="text-xs" style={{ color: COLORS.text.muted }}>Workouts</p>
                        </div>
                        <div
                          className="rounded-xl p-3"
                          style={{
                            background: COLORS.surface.card,
                            borderLeft: `3px solid ${COLORS.accent.amber}`,
                          }}
                        >
                          <Flame className="w-4 h-4 mb-1" style={{ color: COLORS.accent.amber }} />
                          <p className="text-lg font-bold" style={{ color: COLORS.text.primary }}>
                            <AnimatedCounter value={stats.totalCalories} />
                          </p>
                          <p className="text-xs" style={{ color: COLORS.text.muted }}>Calories</p>
                        </div>
                        <div
                          className="rounded-xl p-3"
                          style={{
                            background: COLORS.surface.card,
                            borderLeft: `3px solid ${COLORS.accent.cyan}`,
                          }}
                        >
                          <Clock className="w-4 h-4 mb-1" style={{ color: COLORS.accent.cyan }} />
                          <p className="text-lg font-bold" style={{ color: COLORS.text.primary }}>
                            <AnimatedCounter value={stats.totalDuration} />
                          </p>
                          <p className="text-xs" style={{ color: COLORS.text.muted }}>Minutes</p>
                        </div>
                        <div
                          className="rounded-xl p-3"
                          style={{
                            background: COLORS.surface.card,
                            borderLeft: `3px solid ${COLORS.accent.green}`,
                          }}
                        >
                          <Activity className="w-4 h-4 mb-1" style={{ color: COLORS.accent.green }} />
                          <p className="text-lg font-bold" style={{ color: COLORS.text.primary }}>
                            <AnimatedCounter value={stats.avgCalories} />
                          </p>
                          <p className="text-xs" style={{ color: COLORS.text.muted }}>Avg Cal</p>
                        </div>
                      </div>
                    </>
                  )}
                </motion.div>
              </div>

              {/* Trend Chart */}
              {workouts.length > 0 && (
                <div className="px-4 mb-6">
                  <div
                    className="rounded-2xl p-4"
                    style={{
                      background: COLORS.surface.card,
                      border: `1px solid ${COLORS.surface.border}`,
                    }}
                  >
                    <h3 className="text-sm font-semibold mb-4" style={{ color: COLORS.text.primary }}>
                      Calories Trend
                    </h3>
                    <div className="h-36">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={COLORS.accent.teal} stopOpacity={0.4} />
                              <stop offset="100%" stopColor={COLORS.accent.teal} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <XAxis
                            dataKey="day"
                            tick={{ fill: COLORS.text.muted, fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                            interval="preserveStartEnd"
                          />
                          <YAxis hide />
                          <Tooltip
                            contentStyle={{
                              background: COLORS.background.base,
                              border: `1px solid ${COLORS.surface.border}`,
                              borderRadius: 8,
                            }}
                            labelStyle={{ color: COLORS.text.primary }}
                          />
                          <Area
                            type="monotone"
                            dataKey="calories"
                            stroke={COLORS.accent.teal}
                            strokeWidth={2}
                            fill="url(#tealGrad)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {/* Workout Breakdown */}
              {workouts.length > 0 && (
                <div className="px-4">
                  <h3 className="text-sm font-semibold mb-3" style={{ color: COLORS.text.primary }}>
                    Workout Breakdown
                  </h3>
                  <div
                    className="rounded-2xl p-4 space-y-4"
                    style={{
                      background: COLORS.surface.card,
                      border: `1px solid ${COLORS.surface.border}`,
                    }}
                  >
                    {/* Cardio Progress */}
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm" style={{ color: COLORS.text.primary }}>Cardio</span>
                        <span className="text-sm" style={{ color: COLORS.accent.cyan }}>
                          {stats.cardioCalories} cal
                        </span>
                      </div>
                      <div
                        className="h-2 rounded-full overflow-hidden"
                        style={{ background: COLORS.surface.elevated }}
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.min((stats.cardioCalories / (stats.totalCalories || 1)) * 100, 100)}%`,
                          }}
                          transition={{ duration: 0.6 }}
                          className="h-full rounded-full"
                          style={{ background: COLORS.accent.cyan }}
                        />
                      </div>
                      <p className="text-xs mt-1" style={{ color: COLORS.text.muted }}>
                        {stats.totalCalories > 0
                          ? `${Math.round((stats.cardioCalories / stats.totalCalories) * 100)}%`
                          : "0%"} of total
                      </p>
                    </div>

                    {/* Strength Progress */}
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm" style={{ color: COLORS.text.primary }}>Strength</span>
                        <span className="text-sm" style={{ color: COLORS.accent.green }}>
                          {stats.strengthCalories} cal
                        </span>
                      </div>
                      <div
                        className="h-2 rounded-full overflow-hidden"
                        style={{ background: COLORS.surface.elevated }}
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.min((stats.strengthCalories / (stats.totalCalories || 1)) * 100, 100)}%`,
                          }}
                          transition={{ duration: 0.6 }}
                          className="h-full rounded-full"
                          style={{ background: COLORS.accent.green }}
                        />
                      </div>
                      <p className="text-xs mt-1" style={{ color: COLORS.text.muted }}>
                        {stats.totalCalories > 0
                          ? `${Math.round((stats.strengthCalories / stats.totalCalories) * 100)}%`
                          : "0%"} of total
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="diary"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.18 }}
            >
              {/* Date Navigator */}
              <div className="px-5 mb-4">
                <div
                  className="flex items-center justify-center gap-4 py-2 rounded-full"
                  style={{ background: COLORS.surface.card }}
                >
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigateDate("prev")}
                    className="p-2"
                  >
                    <ChevronLeft className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowDiaryDatePicker(true)}
                    className="flex items-center gap-1"
                  >
                    <span className="text-sm font-medium" style={{ color: COLORS.text.primary }}>
                      {formatDateLabel(selectedDate)}
                    </span>
                    <ChevronRight
                      className="w-4 h-4 rotate-90"
                      style={{ color: COLORS.text.muted }}
                    />
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigateDate("next")}
                    className="p-2"
                  >
                    <ChevronRight className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
                  </motion.button>
                </div>
              </div>

              {/* Diary Summary */}
              <DiarySummaryCard workouts={allWorkouts} selectedDate={selectedDate} />

              {/* Cardio Section */}
              <div className="px-4 mb-6">
                <div
                  className="rounded-2xl p-4"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold" style={{ color: COLORS.text.primary }}>
                      Cardio
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-sm" style={{ color: COLORS.accent.cyan }}>
                        {cardioForDay.reduce((sum, w) => sum + (w.calories || 0), 0)} cal
                      </span>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => navigate("/log-cardio")}
                        className="p-1.5 rounded-full"
                        style={{ background: COLORS.accent.teal }}
                      >
                        <Plus className="w-4 h-4" style={{ color: COLORS.background.base }} />
                      </motion.button>
                    </div>
                  </div>

                  {cardioForDay.length > 0 ? (
                    <div className="space-y-3">
                      {cardioForDay.map((workout) => (
                        <motion.div
                          key={workout.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center justify-between p-3 rounded-xl"
                          style={{ background: COLORS.surface.elevated }}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ background: `${COLORS.accent.cyan}20` }}
                            >
                              <Bike className="w-5 h-5" style={{ color: COLORS.accent.cyan }} />
                            </div>
                            <div>
                              <p className="text-sm font-medium" style={{ color: COLORS.text.primary }}>
                                {workout.exercise_name}
                              </p>
                              <p className="text-xs" style={{ color: COLORS.text.muted }}>
                                {workout.duration_minutes} min
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium" style={{ color: COLORS.accent.cyan }}>
                              {workout.calories} cal
                            </span>
                            <MoreHorizontal className="w-5 h-5" style={{ color: COLORS.text.muted }} />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-sm" style={{ color: COLORS.text.muted }}>
                        No cardio logged for this day
                      </p>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate("/log-cardio")}
                        className="mt-2 text-sm font-medium"
                        style={{ color: COLORS.accent.teal }}
                      >
                        ADD
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>

              {/* Strength Section */}
              <div className="px-4 mb-6">
                <div
                  className="rounded-2xl p-4"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold" style={{ color: COLORS.text.primary }}>
                      Strength
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-sm" style={{ color: COLORS.accent.green }}>
                        {strengthForDay.reduce((sum, w) => sum + (w.calories || 0), 0)} cal
                      </span>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => navigate("/log-strength")}
                        className="p-1.5 rounded-full"
                        style={{ background: COLORS.accent.teal }}
                      >
                        <Plus className="w-4 h-4" style={{ color: COLORS.background.base }} />
                      </motion.button>
                    </div>
                  </div>

                  {strengthForDay.length > 0 ? (
                    <div className="space-y-3">
                      {strengthForDay.map((workout) => (
                        <motion.div
                          key={workout.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center justify-between p-3 rounded-xl"
                          style={{ background: COLORS.surface.elevated }}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ background: `${COLORS.accent.green}20` }}
                            >
                              <Dumbbell className="w-5 h-5" style={{ color: COLORS.accent.green }} />
                            </div>
                            <div>
                              <p className="text-sm font-medium" style={{ color: COLORS.text.primary }}>
                                {workout.exercise_name}
                              </p>
                              <p className="text-xs" style={{ color: COLORS.text.muted }}>
                                {workout.sets} × {workout.reps} @ {workout.weight_value} {workout.weight_unit}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium" style={{ color: COLORS.accent.green }}>
                              {workout.calories || 0}
                            </span>
                            <MoreHorizontal className="w-5 h-5" style={{ color: COLORS.text.muted }} />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-sm" style={{ color: COLORS.text.muted }}>
                        No strength logged for this day
                      </p>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate("/log-strength")}
                        className="mt-2 text-sm font-medium"
                        style={{ color: COLORS.accent.teal }}
                      >
                        ADD
                      </motion.button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Custom Date Picker Modal */}
        <AnimatePresence>
          {showCustomDatePicker && (
            <CustomRangePicker
              onApply={handleCustomRangeApply}
              onClose={() => setShowCustomDatePicker(false)}
              initialRange={customRange}
            />
          )}
        </AnimatePresence>

        {/* Diary Date Picker */}
        <AnimatePresence>
          {showDiaryDatePicker && (
            <DatePickerWheel
              selectedDate={selectedDate}
              onDateSelect={(d) => {
                setSelectedDate(d);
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
