import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { 
  ArrowLeft, 
  Flame, 
  TrendingUp, 
  Target, 
  Utensils, 
  SlidersHorizontal, 
  Download,
  Plus,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  X,
  Check,
  Coffee,
  Sun,
  Moon,
  Cookie,
} from "lucide-react";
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
import { supabase } from "@/integrations/supabase/client";
import { 
  format, 
  subDays, 
  differenceInDays, 
  addDays, 
  isToday, 
  isYesterday, 
  parseISO 
} from "date-fns";

// Design tokens (matching Workout Insights)
const COLORS = {
  background: {
    base: "#08131F",
    gradientTop: "#0B1E2D",
    gradientBottom: "#08131F",
  },
  surface: {
    card: "rgba(255,255,255,0.06)",
    elevated: "rgba(255,255,255,0.08)",
    border: "rgba(255,255,255,0.10)",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "#B7BED6",
    muted: "#7C84A3",
  },
  accent: {
    teal: "#22D3EE",
    deepTeal: "#0891B2",
    amber: "#FBBF24",
    protein: "#22D3EE",
    carbs: "#60A5FA",
    fat: "#FB7185",
  },
  shadow: "0 14px 36px rgba(0,0,0,0.45)",
};

type TimeFilter = "7D" | "30D" | "90D" | "Custom";
type ViewMode = "Insights" | "Diary";

interface FoodLog {
  id: string;
  meal_type: string;
  log_date: string;
  total_calories: number;
  foods: any;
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

const getMealIcon = (mealType: string) => {
  switch (mealType?.toLowerCase()) {
    case "breakfast": return Coffee;
    case "lunch": return Sun;
    case "dinner": return Moon;
    case "snack": return Cookie;
    default: return Utensils;
  }
};

// Animated counter component
const AnimatedCounter = ({ value, duration = 500 }: { value: number; duration?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const incrementTime = duration / Math.abs(end - start || 1);
    const timer = setInterval(() => {
      start += end > start ? Math.ceil((end - start) / 10) : Math.floor((end - start) / 10);
      if ((end > 0 && start >= end) || (end <= 0 && start <= end)) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(start);
      }
    }, Math.max(incrementTime, 16));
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
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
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
            <Check className="w-5 h-5" style={{ color: COLORS.accent.amber }} />
          </button>
        </div>

        <div className="relative rounded-2xl p-4" style={{ background: COLORS.surface.card }}>
          <div
            className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-10 rounded-xl pointer-events-none"
            style={{
              background: `linear-gradient(135deg, ${COLORS.accent.amber}20, ${COLORS.accent.amber}10)`,
              border: `1px solid ${COLORS.accent.amber}40`,
            }}
          />

          <div className="grid grid-cols-3 gap-4">
            <WheelPicker items={months} selectedIndex={selectedMonth} onSelect={setSelectedMonth} />
            <WheelPicker items={days} selectedIndex={selectedDay - 1} onSelect={(i) => setSelectedDay(i + 1)} />
            <WheelPicker items={years} selectedIndex={years.indexOf(selectedYear.toString())} onSelect={(i) => setSelectedYear(parseInt(years[i]))} />
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleDone}
          className="w-full mt-6 py-3 rounded-xl font-medium"
          style={{
            background: `linear-gradient(135deg, ${COLORS.accent.amber}, ${COLORS.accent.amber}CC)`,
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
              style={{ background: COLORS.surface.card, border: `1px solid ${COLORS.surface.border}` }}
            >
              <span style={{ color: COLORS.text.muted }}>Start Date</span>
              <span style={{ color: COLORS.text.primary }}>{format(startDate, "MMM d, yyyy")}</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setPickingEnd(true)}
              className="w-full p-4 rounded-xl flex items-center justify-between"
              style={{ background: COLORS.surface.card, border: `1px solid ${COLORS.surface.border}` }}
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
              style={{ background: COLORS.surface.card, color: COLORS.text.secondary }}
            >
              Cancel
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => onApply({ start: startDate, end: endDate })}
              className="flex-1 py-3 rounded-xl font-medium"
              style={{
                background: `linear-gradient(135deg, ${COLORS.accent.amber}, ${COLORS.accent.amber}CC)`,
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
            onDateSelect={(d) => { setStartDate(d); setPickingStart(false); }}
            onClose={() => setPickingStart(false)}
          />
        )}
        {pickingEnd && (
          <DatePickerWheel
            selectedDate={endDate}
            onDateSelect={(d) => { setEndDate(d); setPickingEnd(false); }}
            onClose={() => setPickingEnd(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

// Today Summary Card Component
const TodaySummaryCard = ({ logs, calorieGoal }: { logs: FoodLog[]; calorieGoal: number }) => {
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todayLogs = logs.filter((l) => l.log_date === todayStr);
  
  const consumed = todayLogs.reduce((sum, l) => sum + (l.total_calories || 0), 0);
  const goal = calorieGoal;
  const remaining = Math.max(0, goal - consumed);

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
      
      <div className="flex items-center justify-between rounded-xl p-3" style={{ background: COLORS.surface.card }}>
        <div className="text-center flex-1">
          <p className="text-xl font-bold" style={{ color: COLORS.text.secondary }}>{goal}</p>
          <p className="text-[10px]" style={{ color: COLORS.text.muted }}>Goal</p>
        </div>
        <span style={{ color: COLORS.text.muted }}>−</span>
        <div className="text-center flex-1">
          <p className="text-xl font-bold" style={{ color: COLORS.accent.amber }}>
            <AnimatedCounter value={consumed} />
          </p>
          <p className="text-[10px] flex items-center justify-center gap-1" style={{ color: COLORS.accent.amber }}>
            <Flame className="w-2.5 h-2.5" /> Food
          </p>
        </div>
        <span style={{ color: COLORS.text.muted }}>=</span>
        <div className="text-center flex-1">
          <p className="text-xl font-bold" style={{ color: COLORS.accent.teal }}>
            <AnimatedCounter value={remaining} />
          </p>
          <p className="text-[10px]" style={{ color: COLORS.accent.teal }}>Remaining</p>
        </div>
      </div>
    </motion.div>
  );
};

// Diary Summary Card Component
const DiarySummaryCard = ({ logs, selectedDate, calorieGoal }: { logs: FoodLog[]; selectedDate: Date; calorieGoal: number }) => {
  const dateStr = format(selectedDate, "yyyy-MM-dd");
  const dayLogs = logs.filter((l) => l.log_date === dateStr);
  
  const consumed = dayLogs.reduce((sum, l) => sum + (l.total_calories || 0), 0);
  const goal = calorieGoal;
  const remaining = Math.max(0, goal - consumed);

  return (
    <div
      className="mx-4 mb-4 flex items-center justify-between rounded-xl p-3"
      style={{ background: COLORS.surface.card }}
    >
      <div className="text-center flex-1">
        <p className="text-lg font-bold" style={{ color: COLORS.text.secondary }}>{goal}</p>
        <p className="text-[10px]" style={{ color: COLORS.text.muted }}>Goal</p>
      </div>
      <span style={{ color: COLORS.text.muted }}>−</span>
      <div className="text-center flex-1">
        <p className="text-lg font-bold" style={{ color: COLORS.accent.amber }}>
          <AnimatedCounter value={consumed} />
        </p>
        <p className="text-[10px] flex items-center justify-center gap-1" style={{ color: COLORS.accent.amber }}>
          <Flame className="w-2.5 h-2.5" /> Food
        </p>
      </div>
      <span style={{ color: COLORS.text.muted }}>=</span>
      <div className="text-center flex-1">
        <p className="text-lg font-bold" style={{ color: COLORS.accent.teal }}>
          <AnimatedCounter value={remaining} />
        </p>
        <p className="text-[10px]" style={{ color: COLORS.accent.teal }}>Remaining</p>
      </div>
    </div>
  );
};

// Macro Bar Component
const MacroBar = ({ label, current, goal, color }: { label: string; current: number; goal: number; color: string }) => {
  const percentage = Math.min((current / goal) * 100, 100);
  
  return (
    <div className="flex-1 p-3 rounded-2xl border" style={{ backgroundColor: COLORS.surface.card, borderColor: COLORS.surface.border }}>
      <div className="flex items-center gap-1.5 mb-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-xs font-medium" style={{ color: COLORS.text.secondary }}>{label}</span>
      </div>
      <p className="text-sm font-bold text-white mb-2">
        {current}g <span className="text-white/40 font-normal">/ {goal}g</span>
      </p>
      <div className="h-1 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
};

export default function NutritionDetailPage() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>("Insights");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("30D");
  const [customRange, setCustomRange] = useState<CustomRange | undefined>();
  const [selectedDate, setSelectedDate] = useState(subDays(new Date(), 1)); // Default to yesterday
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [showDiaryDatePicker, setShowDiaryDatePicker] = useState(false);
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [allLogs, setAllLogs] = useState<FoodLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMetric, setActiveMetric] = useState<"calories" | "protein" | "carbs" | "fat">("calories");
  const [nutritionGoals, setNutritionGoals] = useState({ calories: 2000, protein: 120, carbs: 250, fat: 54 });

  const { start, end } = getDateRange(timeFilter, customRange);

  // Fetch user's custom nutrition goals from profile
  useEffect(() => {
    const fetchGoals = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("calorie_goal, protein_goal, carbs_goal, fat_goal")
        .eq("user_id", session.session.user.id)
        .single();

      if (profile) {
        setNutritionGoals({
          calories: profile.calorie_goal || 2000,
          protein: profile.protein_goal || 120,
          carbs: profile.carbs_goal || 250,
          fat: profile.fat_goal || 54,
        });
      }
    };
    fetchGoals();
  }, []);

  // Fetch all logs for today summary
  useEffect(() => {
    const fetchAllLogs = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data } = await supabase
        .from("food_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(subDays(new Date(), 365), "yyyy-MM-dd"))
        .order("log_date", { ascending: false });

      setAllLogs(data || []);
    };
    fetchAllLogs();
  }, []);

  // Fetch logs in selected range
  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("food_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(start, "yyyy-MM-dd"))
        .lte("log_date", format(end, "yyyy-MM-dd"))
        .order("log_date", { ascending: false });

      setLogs(data || []);
      setLoading(false);
    };
    fetchLogs();
  }, [timeFilter, customRange, start, end]);

  // Summary stats for Insights
  const stats = useMemo(() => {
    const dailyMap: Record<string, number> = {};
    let totalProtein = 0, totalCarbs = 0, totalFat = 0;

    logs.forEach((log) => {
      dailyMap[log.log_date] = (dailyMap[log.log_date] || 0) + log.total_calories;
      const foods = log.foods as any[] || [];
      foods.forEach((food: any) => {
        totalProtein += food.protein || 0;
        totalCarbs += food.carbs || 0;
        totalFat += food.fat || 0;
      });
    });

    const totalCalories = logs.reduce((sum, l) => sum + (l.total_calories || 0), 0);
    const daysLogged = Object.keys(dailyMap).length;
    const bestDay = Math.max(...Object.values(dailyMap), 0);

    return {
      entries: logs.length,
      totalCalories,
      avgCalories: daysLogged > 0 ? Math.round(totalCalories / daysLogged) : 0,
      bestDay,
      daysLogged,
      protein: { current: daysLogged > 0 ? Math.round(totalProtein / daysLogged) : 0, goal: nutritionGoals.protein },
      carbs: { current: daysLogged > 0 ? Math.round(totalCarbs / daysLogged) : 0, goal: nutritionGoals.carbs },
      fat: { current: daysLogged > 0 ? Math.round(totalFat / daysLogged) : 0, goal: nutritionGoals.fat },
      macroDistribution: [
        { name: "Protein", value: totalProtein, color: COLORS.accent.protein },
        { name: "Carbs", value: totalCarbs, color: COLORS.accent.carbs },
        { name: "Fat", value: totalFat, color: COLORS.accent.fat },
      ],
    };
  }, [logs, nutritionGoals]);

  // Diary: logs for selected date
  const diaryLogs = useMemo(() => {
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    return allLogs.filter((l) => l.log_date === dateStr);
  }, [allLogs, selectedDate]);

  // Chart data
  const chartData = useMemo(() => {
    const days = Math.min(differenceInDays(end, start) + 1, 30);
    const dailyMap: Record<string, { calories: number; protein: number; carbs: number; fat: number }> = {};
    
    for (let i = 0; i < days; i++) {
      const d = subDays(end, i);
      dailyMap[format(d, "MMM d")] = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    }
    
    logs.forEach((log) => {
      const key = format(parseISO(log.log_date), "MMM d");
      if (dailyMap[key]) {
        dailyMap[key].calories += log.total_calories || 0;
        const foods = log.foods as any[] || [];
        foods.forEach((food: any) => {
          dailyMap[key].protein += food.protein || 0;
          dailyMap[key].carbs += food.carbs || 0;
          dailyMap[key].fat += food.fat || 0;
        });
      }
    });
    
    return Object.entries(dailyMap)
      .reverse()
      .map(([day, values]) => ({ day, ...values }));
  }, [logs, start, end]);

  const navigateDate = (direction: "prev" | "next") => {
    setSelectedDate((prev) => (direction === "prev" ? subDays(prev, 1) : addDays(prev, 1)));
  };

  const handleFilterChange = (filterId: TimeFilter) => {
    if (filterId === "Custom") {
      setShowCustomDatePicker(true);
    } else {
      setTimeFilter(filterId);
    }
  };

  const metricColors = {
    calories: COLORS.accent.amber,
    protein: COLORS.accent.protein,
    carbs: COLORS.accent.carbs,
    fat: COLORS.accent.fat,
  };

  const mealGroups = useMemo(() => {
    const groups: Record<string, FoodLog[]> = {};
    diaryLogs.forEach((log) => {
      const meal = log.meal_type || "Other";
      if (!groups[meal]) groups[meal] = [];
      groups[meal].push(log);
    });
    return groups;
  }, [diaryLogs]);

  return (
    <MobileLayout>
      <div
        className="min-h-screen pb-8"
        style={{ background: `linear-gradient(to bottom, ${COLORS.background.gradientTop}, ${COLORS.background.base})` }}
      >
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate("/insights")}
                className="p-2 rounded-full"
                style={{ backgroundColor: COLORS.surface.card }}
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </motion.button>
              <div>
                <h1 className="text-xl font-bold text-white">Nutrition Insights</h1>
                <p className="text-xs" style={{ color: COLORS.text.muted }}>
                  Understand patterns, not perfection
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button whileTap={{ scale: 0.95 }} className="p-2 rounded-full" style={{ backgroundColor: COLORS.surface.card }}>
                <SlidersHorizontal className="w-4 h-4 text-white/60" />
              </motion.button>
              <motion.button whileTap={{ scale: 0.95 }} className="p-2 rounded-full" style={{ backgroundColor: COLORS.surface.card }}>
                <Download className="w-4 h-4 text-white/60" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Today Summary Card */}
        <TodaySummaryCard logs={allLogs} calorieGoal={nutritionGoals.calories} />

        {/* View Mode Tabs */}
        <div className="px-4 mb-4">
          <div className="flex rounded-xl p-1" style={{ background: COLORS.surface.card }}>
            {(["Insights", "Diary"] as ViewMode[]).map((mode) => (
              <motion.button
                key={mode}
                onClick={() => setViewMode(mode)}
                className="flex-1 py-2 rounded-lg text-sm font-medium relative"
                style={{
                  color: viewMode === mode ? COLORS.text.primary : COLORS.text.muted,
                }}
              >
                {viewMode === mode && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 rounded-lg"
                    style={{ background: COLORS.surface.elevated, border: `1px solid ${COLORS.surface.border}` }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{mode}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {viewMode === "Insights" ? (
            <motion.div
              key="insights"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.15 }}
            >
              {/* Time Filters */}
              <div className="px-4 mb-5">
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {timeFilters.map((f) => (
                    <motion.button
                      key={f.id}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleFilterChange(f.id)}
                      className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap"
                      style={{
                        backgroundColor: timeFilter === f.id ? `${COLORS.accent.amber}30` : COLORS.surface.card,
                        border: `1px solid ${timeFilter === f.id ? `${COLORS.accent.amber}40` : COLORS.surface.border}`,
                        color: timeFilter === f.id ? COLORS.text.primary : COLORS.text.secondary,
                      }}
                    >
                      {f.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Macro Strip */}
              <div className="px-4 mb-5">
                <div className="flex gap-2">
                  <MacroBar label="Protein" current={stats.protein.current} goal={stats.protein.goal} color={COLORS.accent.protein} />
                  <MacroBar label="Carbs" current={stats.carbs.current} goal={stats.carbs.goal} color={COLORS.accent.carbs} />
                  <MacroBar label="Fat" current={stats.fat.current} goal={stats.fat.goal} color={COLORS.accent.fat} />
                </div>
              </div>

              {/* KPI Row */}
              <div className="px-4 mb-5">
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { icon: Utensils, label: "Entries", value: stats.entries },
                    { icon: Flame, label: "Total Cal", value: stats.totalCalories },
                    { icon: TrendingUp, label: "Avg/Day", value: stats.avgCalories },
                    { icon: Target, label: "Best Day", value: stats.bestDay },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="rounded-2xl p-3 border text-center"
                      style={{ backgroundColor: COLORS.surface.card, borderColor: COLORS.surface.border }}
                    >
                      <stat.icon className="w-4 h-4 mx-auto mb-1" style={{ color: COLORS.accent.amber }} />
                      <p className="text-lg font-bold text-white">
                        {stat.value >= 1000 ? `${(stat.value / 1000).toFixed(1)}k` : stat.value}
                      </p>
                      <p className="text-[10px]" style={{ color: COLORS.text.muted }}>{stat.label}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Chart */}
              <div className="px-4 mb-5">
                <div className="rounded-3xl p-4 border" style={{ backgroundColor: COLORS.surface.card, borderColor: COLORS.surface.border }}>
                  <h3 className="text-sm font-semibold text-white mb-4">Nutrition Over Time</h3>
                  
                  <div className="flex gap-1 mb-4 p-1 rounded-xl" style={{ backgroundColor: COLORS.surface.card }}>
                    {(["calories", "protein", "carbs", "fat"] as const).map((metric) => (
                      <button
                        key={metric}
                        onClick={() => setActiveMetric(metric)}
                        className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all capitalize"
                        style={{
                          backgroundColor: activeMetric === metric ? metricColors[metric] + "30" : "transparent",
                          color: activeMetric === metric ? metricColors[metric] : COLORS.text.muted,
                        }}
                      >
                        {metric}
                      </button>
                    ))}
                  </div>

                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="nutritionGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={metricColors[activeMetric]} stopOpacity={0.3} />
                            <stop offset="100%" stopColor={metricColors[activeMetric]} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="day" tick={{ fill: COLORS.text.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: COLORS.text.muted, fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
                        <Tooltip
                          contentStyle={{ background: "#1a1a2e", border: `1px solid ${COLORS.surface.border}`, borderRadius: 12 }}
                          labelStyle={{ color: "#fff", fontSize: 12 }}
                        />
                        <Area type="monotone" dataKey={activeMetric} stroke={metricColors[activeMetric]} strokeWidth={2} fill="url(#nutritionGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Macro Distribution */}
              <div className="px-4 mb-5">
                <div className="rounded-3xl p-4 border" style={{ backgroundColor: COLORS.surface.card, borderColor: COLORS.surface.border }}>
                  <h3 className="text-sm font-semibold text-white mb-4">Macro Balance</h3>
                  <div className="flex items-center gap-4">
                    <div className="w-28 h-28">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={stats.macroDistribution} innerRadius={32} outerRadius={50} dataKey="value" strokeWidth={0}>
                            {stats.macroDistribution.map((entry, index) => (
                              <Cell key={index} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex-1 space-y-3">
                      {stats.macroDistribution.map((macro) => {
                        const total = stats.macroDistribution.reduce((sum, d) => sum + d.value, 0);
                        const percent = total > 0 ? Math.round((macro.value / total) * 100) : 0;
                        return (
                          <div key={macro.name} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: macro.color }} />
                            <span className="text-xs flex-1" style={{ color: COLORS.text.secondary }}>{macro.name}</span>
                            <span className="text-xs font-medium text-white">{percent}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="diary"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.15 }}
            >
              {/* Date Selector */}
              <div className="px-4 mb-4">
                <div className="flex items-center justify-center gap-3">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigateDate("prev")}
                    className="p-2 rounded-full"
                    style={{ background: COLORS.surface.card }}
                  >
                    <ChevronLeft className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowDiaryDatePicker(true)}
                    className="px-4 py-2 rounded-xl flex items-center gap-2"
                    style={{ background: COLORS.surface.elevated, border: `1px solid ${COLORS.surface.border}` }}
                  >
                    <span className="text-sm font-medium" style={{ color: COLORS.text.primary }}>
                      {formatDateLabel(selectedDate)}
                    </span>
                    <ChevronRight className="w-4 h-4 rotate-90" style={{ color: COLORS.text.muted }} />
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => navigateDate("next")}
                    className="p-2 rounded-full"
                    style={{ background: COLORS.surface.card }}
                  >
                    <ChevronRight className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
                  </motion.button>
                </div>
              </div>

              {/* Diary Summary */}
              <DiarySummaryCard logs={allLogs} selectedDate={selectedDate} calorieGoal={nutritionGoals.calories} />

              {/* Meal Sections */}
              {Object.keys(mealGroups).length > 0 ? (
                <div className="px-4 space-y-4">
                  {Object.entries(mealGroups).map(([mealType, mealLogs]) => {
                    const MealIcon = getMealIcon(mealType);
                    const mealCalories = mealLogs.reduce((sum, l) => sum + (l.total_calories || 0), 0);
                    
                    return (
                      <div key={mealType} className="rounded-2xl p-4 border" style={{ backgroundColor: COLORS.surface.card, borderColor: COLORS.surface.border }}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <MealIcon className="w-4 h-4" style={{ color: COLORS.accent.amber }} />
                            <h3 className="text-sm font-semibold text-white capitalize">{mealType}</h3>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium" style={{ color: COLORS.accent.amber }}>{mealCalories} cal</span>
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              onClick={() => navigate("/log-food")}
                              className="p-1.5 rounded-full"
                              style={{ background: COLORS.surface.elevated }}
                            >
                              <Plus className="w-4 h-4" style={{ color: COLORS.accent.amber }} />
                            </motion.button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {mealLogs.map((log) => {
                            const foods = log.foods as any[] || [];
                            return (
                              <motion.div
                                key={log.id}
                                whileTap={{ scale: 0.98 }}
                                className="p-3 rounded-xl flex items-center justify-between"
                                style={{ background: COLORS.surface.elevated }}
                              >
                                <div>
                                  <p className="text-sm font-medium text-white">
                                    {foods.length > 0 ? foods.map((f: any) => f.name).join(", ") : "Meal"}
                                  </p>
                                  <p className="text-xs" style={{ color: COLORS.text.muted }}>
                                    {format(new Date(log.created_at), "h:mm a")}
                                  </p>
                                </div>
                                <p className="text-sm font-medium" style={{ color: COLORS.accent.amber }}>
                                  {log.total_calories} cal
                                </p>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="px-4 py-12">
                  <div className="rounded-3xl p-8 border text-center" style={{ backgroundColor: COLORS.surface.card, borderColor: COLORS.surface.border }}>
                    <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: `${COLORS.accent.amber}20` }}>
                      <Utensils className="w-8 h-8" style={{ color: COLORS.accent.amber }} />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">No meals logged</h3>
                    <p className="text-sm mb-6" style={{ color: COLORS.text.muted }}>
                      Log your first meal for {formatDateLabel(selectedDate)}
                    </p>
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate("/log-food")}
                      className="px-6 py-3 rounded-full font-medium"
                      style={{ background: `linear-gradient(135deg, ${COLORS.accent.amber}, ${COLORS.accent.amber}CC)`, color: COLORS.background.base }}
                    >
                      Add Meal
                    </motion.button>
                  </div>
                </div>
              )}

              {/* Add Meal Button */}
              {Object.keys(mealGroups).length > 0 && (
                <div className="px-4 mt-4">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => navigate("/log-food")}
                    className="w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2"
                    style={{ background: `linear-gradient(135deg, ${COLORS.accent.amber}, ${COLORS.accent.amber}CC)`, color: COLORS.background.base }}
                  >
                    <Plus className="w-5 h-5" />
                    Add Meal
                  </motion.button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Custom Range Picker */}
        <AnimatePresence>
          {showCustomDatePicker && (
            <CustomRangePicker
              initialRange={customRange}
              onApply={(range) => {
                setCustomRange(range);
                setTimeFilter("Custom");
                setShowCustomDatePicker(false);
              }}
              onClose={() => setShowCustomDatePicker(false)}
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
