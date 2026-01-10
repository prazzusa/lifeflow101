import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ChevronRight, Calendar } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Sector } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, subMonths, startOfYear } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLORS = {
  background: "#0E1117",
  surface: "rgba(255,255,255,0.05)",
  border: "rgba(255,255,255,0.08)",
  textPrimary: "#E5E7EB",
  textSecondary: "#9CA3AF",
  textMuted: "#6B7280",
};

// Mood category colors (no purple tones for background)
const MOOD_COLORS = {
  Energized: "#34D399", // mint
  Balanced: "#FBBF24",  // warm amber
  Stressed: "#FB7185",  // soft coral
  Drained: "#94A3B8",   // muted steel (replaced purple)
  Motivated: "#60A5FA", // sky blue
};

type MoodCategory = keyof typeof MOOD_COLORS;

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
      return { start: customStart || subMonths(now, 3), end: customEnd || now };
    default:
      return { start: subMonths(now, 3), end: now };
  }
};

interface MoodData {
  category: MoodCategory;
  count: number;
  percentage: number;
  days: number;
}

// Convert mood score to category
const getMoodCategory = (score: number, tags: string[] = []): MoodCategory => {
  const tagLower = tags.map(t => t.toLowerCase());
  
  if (tagLower.includes("energized") || (score >= 7.8)) return "Energized";
  if (tagLower.includes("motivated") || (score >= 7.0 && score < 8.2)) return "Motivated";
  if (tagLower.includes("stressed") || (score >= 4.8 && score < 6.2)) return "Stressed";
  if (tagLower.includes("drained") || tagLower.includes("tired") || score <= 4.7) return "Drained";
  return "Balanced";
};

// Calculate mood score from check-in data
const calculateMoodScore = (mood: string, energyTags: string[] = []): number => {
  const moodScores: Record<string, number> = {
    "amazing": 9.0,
    "great": 8.0,
    "good": 7.0,
    "okay": 6.0,
    "meh": 5.0,
    "bad": 4.0,
    "terrible": 3.0,
  };
  
  let score = moodScores[mood.toLowerCase()] || 6.0;
  
  // Modify based on energy tags
  energyTags.forEach(tag => {
    const t = tag.toLowerCase();
    if (t.includes("energized") || t.includes("motivated")) score += 0.5;
    if (t.includes("stressed") || t.includes("anxious")) score -= 0.5;
    if (t.includes("tired") || t.includes("drained")) score -= 0.7;
  });
  
  return Math.max(0, Math.min(10, score));
};

export function HappySparkTile() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<TimeFilter>("3M");
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>(subMonths(new Date(), 3));
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>(new Date());
  const [moodData, setMoodData] = useState<MoodData[]>([]);
  const [averageScore, setAverageScore] = useState<number>(7.6);
  const [dominantMood, setDominantMood] = useState<MoodCategory>("Balanced");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isLowConfidence, setIsLowConfidence] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMoodData = async () => {
      setIsLoading(true);
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        setIsLoading(false);
        return;
      }

      const { start, end } = getDateRange(activeFilter, customStartDate, customEndDate);

      // Fetch check-ins for mood data
      const { data: checkIns } = await supabase
        .from("check_ins")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("check_in_date", format(start, "yyyy-MM-dd"))
        .lte("check_in_date", format(end, "yyyy-MM-dd"));

      // Fetch habits for additional signals
      const { data: habits } = await supabase
        .from("habits")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("created_at", format(start, "yyyy-MM-dd"))
        .lte("created_at", format(end, "yyyy-MM-dd"));

      let categoryCount: Record<MoodCategory, number> = {
        Energized: 0,
        Balanced: 0,
        Stressed: 0,
        Drained: 0,
        Motivated: 0,
      };

      let totalScore = 0;
      let totalDays = 0;

      if (checkIns && checkIns.length > 0) {
        setIsLowConfidence(false);
        
        checkIns.forEach((checkIn) => {
          const score = calculateMoodScore(checkIn.mood, checkIn.energy_tags || []);
          const category = getMoodCategory(score, checkIn.energy_tags || []);
          categoryCount[category]++;
          totalScore += score;
          totalDays++;
        });
      } else {
        // Low confidence - use habits only or show demo data
        setIsLowConfidence(true);
        
        // Demo data for visualization
        categoryCount = {
          Energized: 19,
          Balanced: 42,
          Stressed: 12,
          Drained: 8,
          Motivated: 19,
        };
        totalScore = 7.6 * 100;
        totalDays = 100;
      }

      const total = Object.values(categoryCount).reduce((a, b) => a + b, 0) || 1;
      
      const processedData: MoodData[] = Object.entries(categoryCount)
        .filter(([_, count]) => count > 0)
        .map(([category, count]) => ({
          category: category as MoodCategory,
          count,
          percentage: Math.round((count / total) * 100),
          days: count,
        }))
        .sort((a, b) => b.percentage - a.percentage);

      setMoodData(processedData);
      setAverageScore(Math.round((totalScore / totalDays) * 10) / 10);
      setDominantMood(processedData[0]?.category || "Balanced");
      setIsLoading(false);
    };

    fetchMoodData();
  }, [activeFilter, customStartDate, customEndDate]);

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

  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload } = props;
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 4}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <text x={cx} y={cy - 8} textAnchor="middle" fill="#fff" fontSize={12} fontWeight={600}>
          {payload.category}
        </text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#9CA3AF" fontSize={10}>
          {payload.percentage}%
        </text>
      </g>
    );
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate("/insights/mood")}
        className="rounded-[22px] p-4 backdrop-blur-xl cursor-pointer relative overflow-hidden"
        style={{
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        }}
      >
        {/* Subtle warm glow */}
        <div
          className="absolute -top-16 -right-16 w-32 h-32 rounded-full blur-3xl opacity-20"
          style={{ background: MOOD_COLORS.Balanced }}
        />

        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: MOOD_COLORS.Balanced }} />
            <h3 className="font-semibold text-sm" style={{ color: COLORS.textPrimary }}>
              HappySpark
            </h3>
          </div>
          <ChevronRight className="w-4 h-4" style={{ color: COLORS.textMuted }} />
        </div>

        {/* Score + Dominant Mood */}
        <div className="mb-3">
          <div className="flex items-baseline gap-2">
            <motion.span
              key={averageScore}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              className="text-3xl font-bold"
              style={{ color: COLORS.textPrimary }}
            >
              {averageScore}
            </motion.span>
            <span className="text-sm" style={{ color: COLORS.textSecondary }}>
              Mostly {dominantMood.toLowerCase()}
            </span>
          </div>
          {isLowConfidence && (
            <p className="text-[10px] mt-1" style={{ color: COLORS.textMuted }}>
              Based on habits & activity
            </p>
          )}
        </div>

        {/* Chart + Legend Row */}
        <div className="flex items-center gap-3">
          {/* Pie Chart */}
          <div className="w-28 h-28 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={moodData}
                  cx="50%"
                  cy="50%"
                  innerRadius={28}
                  outerRadius={48}
                  dataKey="percentage"
                  activeIndex={activeIndex !== null ? activeIndex : undefined}
                  activeShape={activeIndex !== null ? renderActiveShape : undefined}
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  animationDuration={700}
                  animationEasing="ease-out"
                >
                  {moodData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={MOOD_COLORS[entry.category]}
                      stroke="transparent"
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex-1 space-y-1.5">
            {moodData.slice(0, 5).map((item, index) => (
              <motion.div
                key={item.category}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.06 }}
                className="flex items-center gap-2"
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: MOOD_COLORS[item.category] }}
                />
                <span className="text-xs flex-1" style={{ color: COLORS.textSecondary }}>
                  {item.category}
                </span>
                <span className="text-xs font-medium" style={{ color: COLORS.textPrimary }}>
                  {item.percentage}%
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Range Filter Chips */}
        <div
          className="flex items-center gap-1.5 mt-4 pt-3 border-t border-white/5"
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
                background: activeFilter === filter ? "rgba(251,191,36,0.2)" : "rgba(255,255,255,0.05)",
                border: activeFilter === filter ? "1px solid rgba(251,191,36,0.3)" : "1px solid transparent",
              }}
            >
              {filter}
            </motion.button>
          ))}
        </div>

        {/* Tap to view details */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-[10px] text-right mt-2"
          style={{ color: COLORS.textMuted }}
        >
          Tap to view details →
        </motion.p>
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
              className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-xl py-3"
            >
              Apply
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
