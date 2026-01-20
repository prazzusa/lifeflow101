import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { 
  ChevronLeft, Target, Trophy, TrendingUp, Calendar, 
  CheckCircle2, XCircle, BarChart3, PieChart, Filter
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { useGoals, Goal } from "@/hooks/useGoals";
import { Progress } from "@/components/ui/progress";
import { format, parseISO, isThisWeek, isThisMonth, subMonths, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPie,
  Pie,
  Cell,
} from "recharts";

const categories = [
  { id: "fitness", label: "Fitness", color: "#10B981" },
  { id: "nutrition", label: "Nutrition", color: "#F59E0B" },
  { id: "mindfulness", label: "Mindfulness", color: "#8B5CF6" },
  { id: "wellness", label: "Wellness", color: "#EC4899" },
  { id: "productivity", label: "Productivity", color: "#3B82F6" },
  { id: "personal", label: "Personal", color: "#EAB308" },
];

type TimeFilter = "all" | "3m" | "6m" | "1y";

export default function GoalsDetailPage() {
  const navigate = useNavigate();
  const { goals, isLoading } = useGoals();
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("3m");

  // Filter goals by time period
  const filteredGoals = useMemo(() => {
    if (timeFilter === "all") return goals;
    
    const now = new Date();
    const monthsAgo = timeFilter === "3m" ? 3 : timeFilter === "6m" ? 6 : 12;
    const cutoffDate = subMonths(now, monthsAgo);
    
    return goals.filter(goal => {
      const goalDate = parseISO(goal.created_at);
      return goalDate >= cutoffDate;
    });
  }, [goals, timeFilter]);

  // Calculate stats
  const stats = useMemo(() => {
    const completed = filteredGoals.filter(g => g.completed);
    const failed = filteredGoals.filter(g => !g.completed && parseISO(g.end_date) < new Date());
    const inProgress = filteredGoals.filter(g => !g.completed && parseISO(g.end_date) >= new Date());
    
    const successRate = filteredGoals.length > 0 
      ? Math.round((completed.length / (completed.length + failed.length || 1)) * 100)
      : 0;

    return {
      total: filteredGoals.length,
      completed: completed.length,
      failed: failed.length,
      inProgress: inProgress.length,
      successRate,
    };
  }, [filteredGoals]);

  // Category breakdown for pie chart
  const categoryData = useMemo(() => {
    const categoryCounts: Record<string, { total: number; completed: number }> = {};
    
    filteredGoals.forEach(goal => {
      if (!categoryCounts[goal.category]) {
        categoryCounts[goal.category] = { total: 0, completed: 0 };
      }
      categoryCounts[goal.category].total += 1;
      if (goal.completed) {
        categoryCounts[goal.category].completed += 1;
      }
    });

    return categories
      .filter(cat => categoryCounts[cat.id])
      .map(cat => ({
        name: cat.label,
        value: categoryCounts[cat.id].total,
        completed: categoryCounts[cat.id].completed,
        color: cat.color,
      }));
  }, [filteredGoals]);

  // Monthly trend data for area chart
  const trendData = useMemo(() => {
    const monthlyData: Record<string, { month: string; completed: number; failed: number }> = {};
    
    const monthsToShow = timeFilter === "3m" ? 3 : timeFilter === "6m" ? 6 : timeFilter === "1y" ? 12 : 12;
    const now = new Date();
    
    // Initialize all months
    for (let i = monthsToShow - 1; i >= 0; i--) {
      const date = subMonths(now, i);
      const key = format(date, "MMM yyyy");
      monthlyData[key] = { month: format(date, "MMM"), completed: 0, failed: 0 };
    }
    
    // Count goals per month
    filteredGoals.forEach(goal => {
      const endDate = parseISO(goal.end_date);
      const key = format(endDate, "MMM yyyy");
      
      if (monthlyData[key]) {
        if (goal.completed) {
          monthlyData[key].completed += 1;
        } else if (endDate < now) {
          monthlyData[key].failed += 1;
        }
      }
    });

    return Object.values(monthlyData);
  }, [filteredGoals, timeFilter]);

  // Completed goals list (sorted by completion date)
  const completedGoals = useMemo(() => {
    return filteredGoals
      .filter(g => g.completed && g.completed_at)
      .sort((a, b) => new Date(b.completed_at!).getTime() - new Date(a.completed_at!).getTime())
      .slice(0, 10);
  }, [filteredGoals]);

  const getCategoryColor = (category: string) => {
    return categories.find(c => c.id === category)?.color || "#6D5DF6";
  };

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-4 flex items-center gap-3"
      >
        <button
          onClick={() => navigate("/insights")}
          className="w-10 h-10 rounded-xl bg-[rgba(255,255,255,0.06)] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-foreground">Goal Analytics</h1>
          <p className="text-xs text-[#8B87A6]">Track your goal completion trends</p>
        </div>
        <Target className="w-5 h-5 text-[#6D5DF6]" />
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Time Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2"
        >
          {(["3m", "6m", "1y", "all"] as TimeFilter[]).map((filter) => (
            <button
              key={filter}
              onClick={() => setTimeFilter(filter)}
              className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                timeFilter === filter
                  ? "bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] text-white"
                  : "bg-[rgba(255,255,255,0.06)] text-[#8B87A6]"
              }`}
            >
              {filter === "all" ? "All" : filter.toUpperCase()}
            </button>
          ))}
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/10 rounded-2xl p-4 border border-emerald-500/20">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-emerald-300">Completed</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{stats.completed}</p>
            <p className="text-xs text-[#8B87A6]">{stats.successRate}% success rate</p>
          </div>
          
          <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/10 rounded-2xl p-4 border border-amber-500/20">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-amber-300">In Progress</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{stats.inProgress}</p>
            <p className="text-xs text-[#8B87A6]">Active goals</p>
          </div>
          
          <div className="bg-gradient-to-br from-rose-500/20 to-pink-500/10 rounded-2xl p-4 border border-rose-500/20">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="w-4 h-4 text-rose-400" />
              <span className="text-xs text-rose-300">Missed</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{stats.failed}</p>
            <p className="text-xs text-[#8B87A6]">Expired incomplete</p>
          </div>
          
          <div className="bg-gradient-to-br from-violet-500/20 to-purple-500/10 rounded-2xl p-4 border border-violet-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4 text-violet-400" />
              <span className="text-xs text-violet-300">Total</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-[#8B87A6]">Goals set</p>
          </div>
        </motion.div>

        {/* Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
        >
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-[#6D5DF6]" />
            <h3 className="text-sm font-semibold text-foreground">Monthly Trend</h3>
          </div>
          
          {trendData.length > 0 ? (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="completedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="failedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fill: '#8B87A6', fontSize: 10 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  />
                  <YAxis 
                    tick={{ fill: '#8B87A6', fontSize: 10 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1A1F2E', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    stroke="#10B981"
                    fill="url(#completedGradient)"
                    strokeWidth={2}
                    name="Completed"
                  />
                  <Area
                    type="monotone"
                    dataKey="failed"
                    stroke="#EF4444"
                    fill="url(#failedGradient)"
                    strokeWidth={2}
                    name="Missed"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-[#8B87A6] text-sm">
              No data available
            </div>
          )}
        </motion.div>

        {/* Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
        >
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 text-[#6D5DF6]" />
            <h3 className="text-sm font-semibold text-foreground">By Category</h3>
          </div>
          
          {categoryData.length > 0 ? (
            <div className="flex items-center gap-4">
              <div className="w-32 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={50}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {categoryData.map((cat) => (
                  <div key={cat.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-xs text-[#B8B3D6]">{cat.name}</span>
                    </div>
                    <span className="text-xs font-medium text-foreground">
                      {cat.completed}/{cat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center text-[#8B87A6] text-sm">
              No category data
            </div>
          )}
        </motion.div>

        {/* Recently Completed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-semibold text-[#B8B3D6] px-1">Recently Completed</h3>
          
          {completedGoals.length > 0 ? (
            <div className="space-y-2">
              {completedGoals.map((goal) => (
                <div
                  key={goal.id}
                  className="bg-[rgba(255,255,255,0.06)] rounded-xl p-3 border border-[rgba(255,255,255,0.08)] flex items-center gap-3"
                >
                  <div 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: getCategoryColor(goal.category) }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{goal.title}</p>
                    <p className="text-xs text-[#8B87A6]">
                      {format(parseISO(goal.completed_at!), "MMM d, yyyy")}
                    </p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[rgba(255,255,255,0.06)] rounded-xl p-6 text-center">
              <Trophy className="w-8 h-8 text-[#8B87A6] mx-auto mb-2" />
              <p className="text-sm text-[#8B87A6]">No completed goals yet</p>
            </div>
          )}
        </motion.div>

        <div className="h-8" />
      </MobileContent>
    </MobileLayout>
  );
}
