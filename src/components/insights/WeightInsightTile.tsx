import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Scale, ChevronRight, TrendingUp, TrendingDown, Calendar } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Area, AreaChart } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, subMonths, startOfYear, differenceInDays } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLORS = {
  background: "#0E1117",
  surface: "rgba(255,255,255,0.05)",
  border: "rgba(255,255,255,0.05)",
  weightLine: "#22D3EE",
  weightGlow: "rgba(34,211,238,0.10)",
  dotHighlight: "#E5E7EB",
  textPrimary: "#E5E7EB",
  textSecondary: "#9CA3AF",
  textMuted: "#6B7280",
};

const timeFilters = ["1M", "3M", "6M", "YTD", "Custom"] as const;
type TimeFilter = typeof timeFilters[number];

const getDateRange = (filter: TimeFilter, customStart?: Date, customEnd?: Date) => {
  const now = new Date();
  switch (filter) {
    case "1M":
      return { start: subDays(now, 30), end: now };
    case "3M":
      return { start: subMonths(now, 3), end: now };
    case "6M":
      return { start: subMonths(now, 6), end: now };
    case "YTD":
      return { start: startOfYear(now), end: now };
    case "Custom":
      return { start: customStart || subMonths(now, 4), end: customEnd || now };
    default:
      return { start: subMonths(now, 4), end: now };
  }
};

interface WeightData {
  date: string;
  value: number;
  displayDate: string;
}

export function WeightInsightTile() {
  const navigate = useNavigate();
  const [unit, setUnit] = useState<"kg" | "lb">("lb");
  const [activeFilter, setActiveFilter] = useState<TimeFilter>("3M");
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>(subMonths(new Date(), 4));
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>(new Date());
  const [weightData, setWeightData] = useState<WeightData[]>([]);
  const [currentWeight, setCurrentWeight] = useState<number | null>(null);
  const [weightDelta, setWeightDelta] = useState<number>(0);
  const [hoveredPoint, setHoveredPoint] = useState<WeightData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchWeightData = async () => {
      setIsLoading(true);
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setIsLoading(false);
        return;
      }

      const { start, end } = getDateRange(activeFilter, customStartDate, customEndDate);

      const { data: logs } = await supabase
        .from("weight_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(start, "yyyy-MM-dd"))
        .lte("log_date", format(end, "yyyy-MM-dd"))
        .order("log_date", { ascending: true });

      if (logs && logs.length > 0) {
        const chartData: WeightData[] = logs.map((log) => {
          let value = Number(log.weight_value);
          // Convert if needed
          if (unit === "kg" && log.weight_unit === "lbs") {
            value = value * 0.453592;
          } else if (unit === "lb" && log.weight_unit === "kg") {
            value = value * 2.20462;
          }
          return {
            date: log.log_date,
            value: Math.round(value * 10) / 10,
            displayDate: format(new Date(log.log_date), "MMM d"),
          };
        });

        setWeightData(chartData);
        setCurrentWeight(chartData[chartData.length - 1]?.value || null);
        
        if (chartData.length >= 2) {
          const delta = chartData[chartData.length - 1].value - chartData[0].value;
          setWeightDelta(Math.round(delta * 10) / 10);
        }
      } else {
        // Mock data for demo
        const mockData: WeightData[] = [
          { date: "2025-09-15", value: unit === "lb" ? 188.5 : 85.5, displayDate: "Sep 15" },
          { date: "2025-10-01", value: unit === "lb" ? 187.8 : 85.2, displayDate: "Oct 1" },
          { date: "2025-10-15", value: unit === "lb" ? 187.2 : 84.9, displayDate: "Oct 15" },
          { date: "2025-11-01", value: unit === "lb" ? 186.8 : 84.7, displayDate: "Nov 1" },
          { date: "2025-11-15", value: unit === "lb" ? 186.5 : 84.6, displayDate: "Nov 15" },
          { date: "2025-12-01", value: unit === "lb" ? 186.3 : 84.5, displayDate: "Dec 1" },
          { date: "2025-12-15", value: unit === "lb" ? 186.1 : 84.4, displayDate: "Dec 15" },
          { date: "2026-01-01", value: unit === "lb" ? 186.1 : 84.4, displayDate: "Jan 1" },
        ];
        setWeightData(mockData);
        setCurrentWeight(mockData[mockData.length - 1].value);
        setWeightDelta(-0.8);
      }
      setIsLoading(false);
    };

    fetchWeightData();
  }, [activeFilter, unit, customStartDate, customEndDate]);

  const handleFilterChange = (filter: TimeFilter) => {
    if (filter === "Custom") {
      setShowCustomPicker(true);
    } else {
      setActiveFilter(filter);
    }
  };

  const handleApplyCustomRange = () => {
    setActiveFilter("Custom");
    setShowCustomPicker(false);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="px-3 py-2 rounded-xl backdrop-blur-xl border border-white/10"
          style={{ background: "rgba(14,17,23,0.95)" }}
        >
          <p className="text-xs text-white/60">{data.displayDate}</p>
          <p className="text-sm font-semibold text-white">
            {data.value} {unit}
          </p>
        </motion.div>
      );
    }
    return null;
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate("/insights/weight")}
        className="rounded-[22px] p-4 backdrop-blur-xl cursor-pointer relative overflow-hidden"
        style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4" style={{ color: COLORS.weightLine }} />
            <h3 className="font-semibold text-sm" style={{ color: COLORS.textPrimary }}>
              InBody Result
            </h3>
          </div>
          
          {/* Unit Toggle */}
          <div
            className="flex items-center rounded-full p-0.5"
            style={{ background: "rgba(255,255,255,0.1)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setUnit("kg")}
              className={cn(
                "px-2.5 py-1 text-xs font-medium rounded-full transition-all duration-160",
                unit === "kg" ? "bg-white/20 text-white" : "text-white/50"
              )}
            >
              kg
            </button>
            <button
              onClick={() => setUnit("lb")}
              className={cn(
                "px-2.5 py-1 text-xs font-medium rounded-full transition-all duration-160",
                unit === "lb" ? "bg-white/20 text-white" : "text-white/50"
              )}
            >
              lb
            </button>
          </div>
        </div>

        {/* Current Weight */}
        <div className="mb-2">
          <motion.div
            key={currentWeight}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.12 }}
            className="flex items-baseline gap-1"
          >
            <span className="text-3xl font-bold" style={{ color: COLORS.textPrimary }}>
              {currentWeight || "—"}
            </span>
            <span className="text-lg font-medium" style={{ color: COLORS.textSecondary }}>
              {unit}
            </span>
          </motion.div>
          
          {/* Delta */}
          <div className="flex items-center gap-1 mt-1">
            {weightDelta !== 0 && (
              <>
                {weightDelta < 0 ? (
                  <TrendingDown className="w-3 h-3 text-emerald-400" />
                ) : (
                  <TrendingUp className="w-3 h-3 text-rose-400" />
                )}
                <span
                  className="text-xs font-medium"
                  style={{ color: weightDelta < 0 ? "#34D399" : "#FB7185" }}
                >
                  {weightDelta > 0 ? "+" : ""}{weightDelta} {unit}
                </span>
              </>
            )}
            <span className="text-xs" style={{ color: COLORS.textMuted }}>
              (last {activeFilter === "Custom" ? "period" : activeFilter === "YTD" ? "YTD" : `${activeFilter.replace("M", " months").replace("1 months", "month")}`})
            </span>
          </div>
        </div>

        {/* Chart */}
        <div className="h-28 -mx-2 mt-3">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weightData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.weightLine} stopOpacity={0.15} />
                  <stop offset="100%" stopColor={COLORS.weightLine} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="displayDate"
                tick={{ fill: COLORS.textMuted, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke={COLORS.weightLine}
                strokeWidth={2}
                fill="url(#weightGradient)"
                dot={{ r: 3, fill: COLORS.weightLine, strokeWidth: 0 }}
                activeDot={{
                  r: 5,
                  fill: COLORS.dotHighlight,
                  stroke: COLORS.weightLine,
                  strokeWidth: 2,
                }}
                animationDuration={800}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Range Filter Chips */}
        <div
          className="flex items-center gap-1.5 mt-3 pt-3 border-t border-white/5"
          onClick={(e) => e.stopPropagation()}
        >
          {timeFilters.map((filter) => (
            <motion.button
              key={filter}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleFilterChange(filter)}
              className={cn(
                "px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-180",
                activeFilter === filter
                  ? "text-white"
                  : "text-white/50 hover:text-white/70"
              )}
              style={{
                background: activeFilter === filter ? "rgba(34,211,238,0.2)" : "rgba(255,255,255,0.05)",
                border: activeFilter === filter ? "1px solid rgba(34,211,238,0.3)" : "1px solid transparent",
              }}
            >
              {filter}
            </motion.button>
          ))}
          <ChevronRight className="w-4 h-4 ml-auto" style={{ color: COLORS.textMuted }} />
        </div>
      </motion.div>

      {/* Custom Range Picker Sheet */}
      <Sheet open={showCustomPicker} onOpenChange={setShowCustomPicker}>
        <SheetContent side="bottom" className="bg-[#0E1117] border-t border-white/10 rounded-t-3xl">
          <SheetHeader className="pb-4">
            <SheetTitle className="text-white text-lg">Select Date Range</SheetTitle>
          </SheetHeader>
          
          <div className="space-y-4">
            <div>
              <p className="text-sm text-white/60 mb-2">Start Date</p>
              <CalendarComponent
                mode="single"
                selected={customStartDate}
                onSelect={setCustomStartDate}
                className="rounded-xl border border-white/10 bg-white/5 pointer-events-auto"
              />
            </div>
            
            <div>
              <p className="text-sm text-white/60 mb-2">End Date</p>
              <CalendarComponent
                mode="single"
                selected={customEndDate}
                onSelect={setCustomEndDate}
                className="rounded-xl border border-white/10 bg-white/5 pointer-events-auto"
              />
            </div>
            
            <Button
              onClick={handleApplyCustomRange}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl py-3"
            >
              Apply
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
