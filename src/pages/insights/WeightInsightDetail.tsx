import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import {
  ChevronLeft,
  Scale,
  TrendingDown,
  TrendingUp,
  Target,
  ExternalLink,
  Calendar,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays } from "date-fns";

export default function WeightInsightDetail() {
  const navigate = useNavigate();
  const [data, setData] = useState<{
    startWeight: number;
    currentWeight: number;
    goalWeight: number;
    change: number;
    percentChange: number;
    chartData: any[];
    unit: string;
  }>({
    startWeight: 186.3,
    currentWeight: 183.2,
    goalWeight: 175,
    change: -3.1,
    percentChange: -1.7,
    chartData: [],
    unit: "lbs",
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const thirtyDaysAgo = subDays(new Date(), 30);
      const { data: logs } = await supabase
        .from("weight_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(thirtyDaysAgo, "yyyy-MM-dd"))
        .order("log_date", { ascending: true });

      // Get target weight from profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("target_weight_value, target_weight_unit")
        .eq("user_id", session.session.user.id)
        .single();

      if (logs && logs.length > 0) {
        const startWeight = logs[0].weight_value;
        const currentWeight = logs[logs.length - 1].weight_value;
        const change = currentWeight - startWeight;
        const goalWeight = profile?.target_weight_value || 175;

        const chartData = logs.map((log) => ({
          date: format(new Date(log.log_date), "MM/dd"),
          weight: log.weight_value,
        }));

        setData({
          startWeight,
          currentWeight,
          goalWeight,
          change,
          percentChange: (change / startWeight) * 100,
          chartData,
          unit: logs[0].weight_unit || "lbs",
        });
      } else {
        setData({
          startWeight: 186.3,
          currentWeight: 183.2,
          goalWeight: profile?.target_weight_value || 175,
          change: -3.1,
          percentChange: -1.7,
          chartData: [
            { date: "01/01", weight: 186.3 },
            { date: "01/07", weight: 185.8 },
            { date: "01/14", weight: 185.2 },
            { date: "01/21", weight: 184.5 },
            { date: "01/28", weight: 183.8 },
            { date: "02/04", weight: 183.2 },
          ],
          unit: "lbs",
        });
      }
    };
    fetchData();
  }, []);

  const accentColor = "#8B5CF6";
  const isLoss = data.change <= 0;
  const progressToGoal = Math.max(0, Math.min(100, ((data.startWeight - data.currentWeight) / (data.startWeight - data.goalWeight)) * 100));

  return (
    <MobileLayout>
      <div className="min-h-screen bg-gradient-to-b from-[#2A123D] to-[#0B0F1A] pb-24">
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-6">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/insights")}
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </motion.button>
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5" style={{ color: accentColor }} />
              <h1 className="text-xl font-bold text-white">Weight Insights</h1>
            </div>
          </div>
        </div>

        <div className="px-4 space-y-4">
          {/* Main Chart Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-gradient-to-br from-violet-500/20 to-transparent border border-violet-500/30 relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-30 bg-violet-500" />
            
            <div className="relative z-10">
              <p className="text-white/70 text-sm mb-1">Last 30 Days</p>
              <div className="flex items-baseline gap-2">
                <p className="text-white text-3xl font-bold">
                  {isLoss ? "Lost" : "Gained"} {Math.abs(data.change).toFixed(1)} {data.unit}
                </p>
              </div>
              <div className="flex items-center gap-1 mt-1">
                {isLoss ? (
                  <TrendingDown className="w-4 h-4 text-violet-400" />
                ) : (
                  <TrendingUp className="w-4 h-4 text-violet-400" />
                )}
                <span className="text-violet-400 text-sm font-medium">
                  {Math.abs(data.percentChange).toFixed(1)}% body weight
                </span>
              </div>

              <div className="h-40 mt-4 -mx-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.chartData}>
                    <XAxis dataKey="date" tick={{ fill: "#8B87A6", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis 
                      domain={['dataMin - 2', 'dataMax + 2']} 
                      tick={{ fill: "#8B87A6", fontSize: 10 }} 
                      axisLine={false} 
                      tickLine={false}
                      width={40}
                    />
                    <ReferenceLine y={data.goalWeight} stroke="#8B5CF6" strokeDasharray="4 4" strokeOpacity={0.5} />
                    <Line 
                      type="monotone" 
                      dataKey="weight" 
                      stroke="#A78BFA" 
                      strokeWidth={2} 
                      dot={{ fill: "#A78BFA", r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          {/* Weight Stats */}
          <div className="grid grid-cols-2 gap-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <p className="text-white/50 text-xs mb-1">Starting Weight</p>
              <p className="text-white text-xl font-bold">{data.startWeight} {data.unit}</p>
              <p className="text-white/40 text-[10px]">Past 30 days</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <p className="text-white/50 text-xs mb-1">Current Weight</p>
              <p className="text-white text-xl font-bold">{data.currentWeight} {data.unit}</p>
              <p className="text-violet-400 text-[10px]">{isLoss ? "↓" : "↑"} {Math.abs(data.change).toFixed(1)} {data.unit}</p>
            </motion.div>
          </div>

          {/* Goal Progress */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-2xl bg-gradient-to-br from-violet-500/10 to-transparent border border-violet-500/20"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center">
                <Target className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <p className="text-white font-medium">Goal: {data.goalWeight} {data.unit}</p>
                <p className="text-white/50 text-xs">{(data.currentWeight - data.goalWeight).toFixed(1)} {data.unit} to go</p>
              </div>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressToGoal}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400"
              />
            </div>
            <p className="text-white/50 text-xs mt-2 text-right">{progressToGoal.toFixed(0)}% to goal</p>
          </motion.div>

          {/* Recent Entries */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-violet-400" />
              Recent Entries
            </h3>
            <div className="space-y-2">
              {data.chartData.slice(-5).reverse().map((entry, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <span className="text-white/60 text-sm">{entry.date}</span>
                  <span className="text-white font-medium">{entry.weight} {data.unit}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Log Weight CTA */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/fitness/log-weight")}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-400 font-medium"
          >
            <Scale className="w-5 h-5" />
            Log Weight
          </motion.button>

          {/* Export */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-white/60"
          >
            <ExternalLink className="w-4 h-4" />
            Export Weight Data
          </motion.button>
        </div>
      </div>
      <BottomNav />
    </MobileLayout>
  );
}
