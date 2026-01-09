import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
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
  ChevronRight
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
  LineChart,
  Line,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfYear, differenceInDays, subYears } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";

// Color tokens
const COLORS = {
  background: "#0B0F1A",
  gradientStart: "#101B2D",
  cardBg: "rgba(255,255,255,0.06)",
  cardElevated: "rgba(255,255,255,0.08)",
  border: "rgba(255,255,255,0.08)",
  textPrimary: "#FFFFFF",
  textSecondary: "#B7BED6",
  textMuted: "#7C84A3",
  calories: "#FBBF24",
  protein: "#22D3EE",
  carbs: "#60A5FA",
  fat: "#FB7185",
};

const timeFilters = [
  { id: "7D", label: "7D" },
  { id: "30D", label: "30D" },
  { id: "90D", label: "90D" },
  { id: "YTD", label: "YTD" },
  { id: "1Y", label: "1Y" },
  { id: "custom", label: "Custom" },
];

const getDateRange = (filter: string, customStart?: Date, customEnd?: Date) => {
  const now = new Date();
  switch (filter) {
    case "7D": return { start: subDays(now, 7), end: now, days: 7 };
    case "30D": return { start: subDays(now, 30), end: now, days: 30 };
    case "90D": return { start: subDays(now, 90), end: now, days: 90 };
    case "YTD": return { start: startOfYear(now), end: now, days: differenceInDays(now, startOfYear(now)) };
    case "1Y": return { start: subYears(now, 1), end: now, days: 365 };
    case "custom": 
      if (customStart && customEnd) {
        return { start: customStart, end: customEnd, days: differenceInDays(customEnd, customStart) };
      }
      return { start: subDays(now, 30), end: now, days: 30 };
    default: return { start: subDays(now, 30), end: now, days: 30 };
  }
};

// Animated counter component
const AnimatedNumber = ({ value, duration = 300 }: { value: number; duration?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValue = useRef(0);

  useEffect(() => {
    const startValue = prevValue.current;
    const endValue = value;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        prevValue.current = endValue;
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return <>{displayValue.toLocaleString()}</>;
};

// Macro progress bar component
const MacroBar = ({ 
  label, 
  current, 
  goal, 
  color, 
  unit = "g",
  onTap 
}: { 
  label: string; 
  current: number; 
  goal: number; 
  color: string;
  unit?: string;
  onTap: () => void;
}) => {
  const percentage = Math.min((current / goal) * 100, 100);
  
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onTap}
      className="flex-1 p-3 rounded-2xl border transition-all"
      style={{ 
        backgroundColor: COLORS.cardBg,
        borderColor: COLORS.border,
      }}
    >
      <div className="flex items-center gap-1.5 mb-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>{label}</span>
      </div>
      <p className="text-sm font-bold text-white mb-2">
        {current}{unit} <span className="text-white/40 font-normal">/ {goal}{unit}</span>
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
    </motion.button>
  );
};

export default function NutritionDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>();
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>();
  const [activeMetric, setActiveMetric] = useState<"calories" | "protein" | "carbs" | "fat">("calories");
  
  const [data, setData] = useState({
    goalCalories: 2500,
    consumedCalories: 0,
    remainingCalories: 0,
    avgCaloriesPerDay: 0,
    entries: 0,
    bestDay: 0,
    protein: { current: 0, goal: 140 },
    carbs: { current: 0, goal: 250 },
    fat: { current: 0, goal: 70 },
    dailyData: [] as { date: string; calories: number; protein: number; carbs: number; fat: number }[],
    macroDistribution: [] as { name: string; value: number; color: string }[],
    frequentFoods: [] as { name: string; count: number; calories: number; protein: number }[],
    hasData: false,
  });

  const { start, end } = getDateRange(timeFilter, customStartDate, customEndDate);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: logs } = await supabase
        .from("food_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(start, "yyyy-MM-dd"))
        .lte("log_date", format(end, "yyyy-MM-dd"))
        .order("log_date", { ascending: true });

      if (logs && logs.length > 0) {
        const dailyMap: Record<string, { calories: number; protein: number; carbs: number; fat: number }> = {};
        const foodCounts: Record<string, { count: number; calories: number; protein: number }> = {};
        let totalProtein = 0, totalCarbs = 0, totalFat = 0;

        logs.forEach((log) => {
          const date = log.log_date;
          if (!dailyMap[date]) {
            dailyMap[date] = { calories: 0, protein: 0, carbs: 0, fat: 0 };
          }
          dailyMap[date].calories += log.total_calories || 0;
          
          // Parse foods for macros
          const foods = log.foods as any[] || [];
          foods.forEach((food: any) => {
            const protein = food.protein || 0;
            const carbs = food.carbs || 0;
            const fat = food.fat || 0;
            const calories = food.calories || 0;
            
            dailyMap[date].protein += protein;
            dailyMap[date].carbs += carbs;
            dailyMap[date].fat += fat;
            totalProtein += protein;
            totalCarbs += carbs;
            totalFat += fat;
            
            // Track frequent foods
            const foodName = food.name || "Unknown";
            if (!foodCounts[foodName]) {
              foodCounts[foodName] = { count: 0, calories: 0, protein: 0 };
            }
            foodCounts[foodName].count++;
            foodCounts[foodName].calories = calories;
            foodCounts[foodName].protein = protein;
          });
        });

        const dailyData = Object.entries(dailyMap)
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([date, values]) => ({
            date: format(new Date(date), "MMM d"),
            ...values,
          }));

        const totalCalories = Object.values(dailyMap).reduce((sum, d) => sum + d.calories, 0);
        const daysLogged = Object.keys(dailyMap).length;
        const bestDay = Math.max(...Object.values(dailyMap).map(d => d.calories));
        
        const frequentFoods = Object.entries(foodCounts)
          .sort((a, b) => b[1].count - a[1].count)
          .slice(0, 5)
          .map(([name, data]) => ({ name, ...data }));

        const totalMacros = totalProtein + totalCarbs + totalFat;
        const macroDistribution = [
          { name: "Protein", value: totalProtein, color: COLORS.protein },
          { name: "Carbs", value: totalCarbs, color: COLORS.carbs },
          { name: "Fat", value: totalFat, color: COLORS.fat },
        ];

        setData({
          goalCalories: 2500 * daysLogged,
          consumedCalories: totalCalories,
          remainingCalories: Math.max(0, 2500 * daysLogged - totalCalories),
          avgCaloriesPerDay: daysLogged > 0 ? Math.round(totalCalories / daysLogged) : 0,
          entries: logs.length,
          bestDay,
          protein: { current: Math.round(totalProtein / daysLogged) || 0, goal: 140 },
          carbs: { current: Math.round(totalCarbs / daysLogged) || 0, goal: 250 },
          fat: { current: Math.round(totalFat / daysLogged) || 0, goal: 70 },
          dailyData,
          macroDistribution,
          frequentFoods,
          hasData: true,
        });
      } else {
        setData(prev => ({ ...prev, hasData: false }));
      }
    };
    fetchData();
  }, [timeFilter, customStartDate, customEndDate]);

  const handleFilterChange = (filterId: string) => {
    if (filterId === "custom") {
      setShowCustomPicker(true);
    } else {
      setTimeFilter(filterId);
    }
  };

  const applyCustomRange = () => {
    if (customStartDate && customEndDate) {
      setTimeFilter("custom");
      setShowCustomPicker(false);
    }
  };

  const metricColors = {
    calories: COLORS.calories,
    protein: COLORS.protein,
    carbs: COLORS.carbs,
    fat: COLORS.fat,
  };

  const metricLabels = {
    calories: "kcal",
    protein: "g",
    carbs: "g",
    fat: "g",
  };

  const getChartData = () => {
    return data.dailyData.map(d => ({
      date: d.date,
      value: d[activeMetric],
    }));
  };

  const insights = [
    data.protein.current >= data.protein.goal * 0.8 
      ? "Great protein intake! You're hitting 80%+ of your goal."
      : "Try adding a protein-rich snack midday.",
    "Dinner calories tend to be highest. Consider lighter evening meals.",
    `You logged ${data.entries} meals this period. Consistency is key!`,
  ];

  return (
    <MobileLayout>
      <div 
        className="min-h-screen pb-8"
        style={{ background: `linear-gradient(to bottom, ${COLORS.gradientStart}, ${COLORS.background})` }}
      >
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate("/insights")}
                className="p-2 rounded-full"
                style={{ backgroundColor: COLORS.cardBg }}
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </motion.button>
              <div>
                <h1 className="text-xl font-bold text-white">Nutrition Insights</h1>
                <p className="text-xs" style={{ color: COLORS.textMuted }}>
                  Understand patterns, not perfection
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-full"
                style={{ backgroundColor: COLORS.cardBg }}
              >
                <SlidersHorizontal className="w-4 h-4 text-white/60" />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-full"
                style={{ backgroundColor: COLORS.cardBg }}
              >
                <Download className="w-4 h-4 text-white/60" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Range Filter Chips */}
        <div className="px-5 mb-5">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {timeFilters.map((f) => (
              <motion.button
                key={f.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleFilterChange(f.id)}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap"
                style={{
                  backgroundColor: timeFilter === f.id 
                    ? "rgba(34,211,238,0.18)" 
                    : COLORS.cardBg,
                  border: `1px solid ${timeFilter === f.id ? "rgba(34,211,238,0.25)" : COLORS.border}`,
                  color: timeFilter === f.id ? "#FFFFFF" : COLORS.textSecondary,
                  boxShadow: timeFilter === f.id ? "0 0 20px rgba(34,211,238,0.15)" : "none",
                }}
              >
                {f.label}
              </motion.button>
            ))}
          </div>
        </div>

        {data.hasData ? (
          <>
            {/* Top Summary Card */}
            <div className="px-4 mb-5">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl p-5 border"
                style={{ 
                  backgroundColor: COLORS.cardElevated,
                  borderColor: COLORS.border,
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="text-center flex-1">
                    <p className="text-xs mb-1" style={{ color: COLORS.textMuted }}>Goal</p>
                    <p className="text-2xl font-bold text-white">
                      <AnimatedNumber value={data.goalCalories} />
                    </p>
                  </div>
                  <span className="text-xl text-white/30 font-light">−</span>
                  <div className="text-center flex-1">
                    <p className="text-xs mb-1" style={{ color: COLORS.textMuted }}>Food</p>
                    <p className="text-2xl font-bold" style={{ color: COLORS.calories }}>
                      <AnimatedNumber value={data.consumedCalories} />
                    </p>
                  </div>
                  <span className="text-xl text-white/30 font-light">=</span>
                  <div className="text-center flex-1">
                    <p className="text-xs mb-1" style={{ color: COLORS.textMuted }}>Remaining</p>
                    <p className="text-2xl font-bold" style={{ color: COLORS.protein }}>
                      <AnimatedNumber value={data.remainingCalories} />
                    </p>
                  </div>
                </div>
                <p className="text-xs text-center" style={{ color: COLORS.textMuted }}>
                  Average per day: {data.avgCaloriesPerDay.toLocaleString()} cal
                </p>
              </motion.div>
            </div>

            {/* Macro Strip */}
            <div className="px-4 mb-5">
              <div className="flex gap-2">
                <MacroBar
                  label="Protein"
                  current={data.protein.current}
                  goal={data.protein.goal}
                  color={COLORS.protein}
                  onTap={() => setActiveMetric("protein")}
                />
                <MacroBar
                  label="Carbs"
                  current={data.carbs.current}
                  goal={data.carbs.goal}
                  color={COLORS.carbs}
                  onTap={() => setActiveMetric("carbs")}
                />
                <MacroBar
                  label="Fat"
                  current={data.fat.current}
                  goal={data.fat.goal}
                  color={COLORS.fat}
                  onTap={() => setActiveMetric("fat")}
                />
              </div>
            </div>

            {/* KPI Row */}
            <div className="px-4 mb-5">
              <div className="grid grid-cols-4 gap-2">
                {[
                  { icon: Utensils, label: "Entries", value: data.entries },
                  { icon: Flame, label: "Total Cal", value: data.consumedCalories },
                  { icon: TrendingUp, label: "Avg/Day", value: data.avgCaloriesPerDay },
                  { icon: Target, label: "Best Day", value: data.bestDay },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="rounded-2xl p-3 border text-center"
                    style={{ backgroundColor: COLORS.cardBg, borderColor: COLORS.border }}
                  >
                    <stat.icon className="w-4 h-4 mx-auto mb-1" style={{ color: COLORS.calories }} />
                    <p className="text-lg font-bold text-white">
                      {stat.value >= 1000 ? `${(stat.value / 1000).toFixed(1)}k` : stat.value}
                    </p>
                    <p className="text-[10px]" style={{ color: COLORS.textMuted }}>{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Main Chart Card */}
            <div className="px-4 mb-5">
              <div 
                className="rounded-3xl p-4 border"
                style={{ backgroundColor: COLORS.cardBg, borderColor: COLORS.border }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white">Nutrition Over Time</h3>
                </div>
                
                {/* Metric Toggle */}
                <div className="flex gap-1 mb-4 p-1 rounded-xl" style={{ backgroundColor: COLORS.cardBg }}>
                  {(["calories", "protein", "carbs", "fat"] as const).map((metric) => (
                    <button
                      key={metric}
                      onClick={() => setActiveMetric(metric)}
                      className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all capitalize"
                      style={{
                        backgroundColor: activeMetric === metric ? metricColors[metric] + "30" : "transparent",
                        color: activeMetric === metric ? metricColors[metric] : COLORS.textMuted,
                      }}
                    >
                      {metric}
                    </button>
                  ))}
                </div>

                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getChartData()}>
                      <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={metricColors[activeMetric]} stopOpacity={0.3} />
                          <stop offset="100%" stopColor={metricColors[activeMetric]} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis 
                        dataKey="date" 
                        tick={{ fill: COLORS.textMuted, fontSize: 10 }} 
                        axisLine={false} 
                        tickLine={false} 
                      />
                      <YAxis 
                        tick={{ fill: COLORS.textMuted, fontSize: 10 }} 
                        axisLine={false} 
                        tickLine={false}
                        width={35}
                      />
                      <Tooltip
                        contentStyle={{ 
                          background: "#1a1a2e", 
                          border: `1px solid ${COLORS.border}`, 
                          borderRadius: 12,
                          boxShadow: "0 8px 32px rgba(0,0,0,0.3)"
                        }}
                        labelStyle={{ color: "#fff", fontSize: 12 }}
                        formatter={(value: number) => [`${value} ${metricLabels[activeMetric]}`, activeMetric]}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke={metricColors[activeMetric]}
                        strokeWidth={2}
                        fill="url(#chartGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Macro Balance Donut */}
            <div className="px-4 mb-5">
              <div 
                className="rounded-3xl p-4 border"
                style={{ backgroundColor: COLORS.cardBg, borderColor: COLORS.border }}
              >
                <h3 className="text-sm font-semibold text-white mb-4">Macro Balance</h3>
                <div className="flex items-center gap-4">
                  <div className="w-28 h-28">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.macroDistribution}
                          innerRadius={32}
                          outerRadius={50}
                          dataKey="value"
                          strokeWidth={0}
                        >
                          {data.macroDistribution.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ 
                            background: "#1a1a2e", 
                            border: `1px solid ${COLORS.border}`, 
                            borderRadius: 8 
                          }}
                          formatter={(value: number, name: string) => {
                            const total = data.macroDistribution.reduce((sum, d) => sum + d.value, 0);
                            const percent = total > 0 ? Math.round((value / total) * 100) : 0;
                            return [`${percent}%`, name];
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex-1 space-y-3">
                    {data.macroDistribution.map((macro) => {
                      const total = data.macroDistribution.reduce((sum, d) => sum + d.value, 0);
                      const percent = total > 0 ? Math.round((macro.value / total) * 100) : 0;
                      return (
                        <div key={macro.name} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: macro.color }} />
                          <span className="text-xs flex-1" style={{ color: COLORS.textSecondary }}>
                            {macro.name}
                          </span>
                          <span className="text-xs font-medium text-white">{percent}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Frequent Foods */}
            {data.frequentFoods.length > 0 && (
              <div className="px-4 mb-5">
                <div 
                  className="rounded-3xl p-4 border"
                  style={{ backgroundColor: COLORS.cardBg, borderColor: COLORS.border }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-white">Frequent Foods</h3>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full"
                      style={{ backgroundColor: COLORS.protein + "20", color: COLORS.protein }}
                    >
                      <Plus className="w-3 h-3" />
                      Add food
                    </motion.button>
                  </div>
                  <div className="space-y-2">
                    {data.frequentFoods.map((food, i) => (
                      <motion.div
                        key={food.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center justify-between p-3 rounded-xl"
                        style={{ backgroundColor: COLORS.cardBg }}
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{food.name}</p>
                          <p className="text-xs" style={{ color: COLORS.textMuted }}>
                            {food.count} times
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-white">{food.calories} cal</p>
                          <p className="text-xs">
                            <span style={{ color: COLORS.protein }}>{food.protein}g P</span>
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Smart Insight Card */}
            <div className="px-4 mb-5">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="rounded-3xl p-4 border"
                style={{ 
                  backgroundColor: COLORS.cardBg, 
                  borderColor: COLORS.border,
                  background: `linear-gradient(135deg, ${COLORS.cardBg}, rgba(34,211,238,0.05))`
                }}
              >
                <div className="flex items-start gap-3">
                  <div 
                    className="p-2 rounded-xl"
                    style={{ backgroundColor: COLORS.protein + "20" }}
                  >
                    <Sparkles className="w-4 h-4" style={{ color: COLORS.protein }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-white mb-1">Smart Insight</p>
                    <p className="text-xs" style={{ color: COLORS.textSecondary }}>
                      {insights[Math.floor(Math.random() * insights.length)]}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4" style={{ color: COLORS.textMuted }} />
                </div>
              </motion.div>
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="px-4 py-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl p-8 border text-center"
              style={{ backgroundColor: COLORS.cardBg, borderColor: COLORS.border }}
            >
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: COLORS.calories + "20" }}
              >
                <Utensils className="w-8 h-8" style={{ color: COLORS.calories }} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No nutrition entries yet</h3>
              <p className="text-sm mb-6" style={{ color: COLORS.textMuted }}>
                Start logging meals to see your nutrition insights
              </p>
              <div className="flex gap-2 justify-center">
                <Button
                  onClick={() => navigate("/log-food")}
                  className="rounded-full px-6"
                  style={{ backgroundColor: COLORS.protein }}
                >
                  Quick Add
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full px-6 border-white/20 text-white hover:bg-white/10"
                >
                  Scan Meal
                </Button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Custom Date Picker Sheet */}
        <Sheet open={showCustomPicker} onOpenChange={setShowCustomPicker}>
          <SheetContent side="bottom" className="bg-[#0B0F1A] border-white/10 rounded-t-3xl">
            <SheetHeader className="mb-4">
              <SheetTitle className="text-white">Select date range</SheetTitle>
            </SheetHeader>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-white/60 mb-2">Start Date</p>
                <Calendar
                  mode="single"
                  selected={customStartDate}
                  onSelect={setCustomStartDate}
                  className="rounded-xl border border-white/10 bg-white/5"
                />
              </div>
              <div>
                <p className="text-xs text-white/60 mb-2">End Date</p>
                <Calendar
                  mode="single"
                  selected={customEndDate}
                  onSelect={setCustomEndDate}
                  className="rounded-xl border border-white/10 bg-white/5"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setShowCustomPicker(false)}
                  className="flex-1 rounded-full border-white/20 text-white hover:bg-white/10"
                >
                  Cancel
                </Button>
                <Button
                  onClick={applyCustomRange}
                  disabled={!customStartDate || !customEndDate}
                  className="flex-1 rounded-full"
                  style={{ backgroundColor: COLORS.protein }}
                >
                  Apply
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </MobileLayout>
  );
}
