import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { ArrowLeft, Scale, TrendingDown, TrendingUp, Calendar, Dumbbell, Percent, Droplets } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Area,
  AreaChart,
  ReferenceLine,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, startOfYear, differenceInDays } from "date-fns";

const timeFilters = [
  { id: "7D", label: "7D" },
  { id: "30D", label: "30D" },
  { id: "90D", label: "90D" },
  { id: "YTD", label: "YTD" },
];

const getDateRange = (filter: string) => {
  const now = new Date();
  switch (filter) {
    case "7D": return { start: subDays(now, 7), end: now };
    case "30D": return { start: subDays(now, 30), end: now };
    case "90D": return { start: subDays(now, 90), end: now };
    case "YTD": return { start: startOfYear(now), end: now };
    default: return { start: subDays(now, 30), end: now };
  }
};

interface MetricData {
  current: number;
  start: number;
  change: number;
  lowest: number;
  highest: number;
  avg: number;
  chartData: { date: string; value: number }[];
}

const emptyMetric: MetricData = { current: 0, start: 0, change: 0, lowest: 0, highest: 0, avg: 0, chartData: [] };

const METRICS = [
  { key: "weight", label: "Weight", unit: "lbs", icon: Scale, color: "#22D3EE", gradient: "weightGrad" },
  { key: "smm", label: "SMM", unit: "kg", icon: Dumbbell, color: "#34D399", gradient: "smmGrad" },
  { key: "pbf", label: "PBF", unit: "%", icon: Percent, color: "#FB923C", gradient: "pbfGrad" },
  { key: "ecw", label: "ECW", unit: "ratio", icon: Droplets, color: "#818CF8", gradient: "ecwGrad" },
] as const;

function buildMetric(logs: any[], field: string): MetricData {
  const values = logs.map(l => l[field]).filter((v): v is number => v != null && v > 0);
  if (values.length === 0) return emptyMetric;
  const start = values[0];
  const current = values[values.length - 1];
  return {
    current,
    start,
    change: Math.round((current - start) * 100) / 100,
    lowest: Math.min(...values),
    highest: Math.max(...values),
    avg: Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100,
    chartData: logs
      .filter(l => l[field] != null && l[field] > 0)
      .map(l => ({ date: format(new Date(l.log_date), "MMM d"), value: l[field] })),
  };
}

function MetricTrendCard({ metric, data }: { metric: typeof METRICS[number]; data: MetricData }) {
  if (data.chartData.length === 0) return null;
  const isPositiveGood = metric.key === "smm";
  const isGood = isPositiveGood ? data.change >= 0 : data.change <= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-4 border border-white/10"
      style={{ background: "rgba(255,255,255,0.04)" }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <metric.icon className="w-4 h-4" style={{ color: metric.color }} />
          <h3 className="text-sm font-semibold text-white">{metric.label}</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xl font-bold text-white">{data.current}</span>
          <span className="text-xs text-white/50">{metric.unit}</span>
        </div>
      </div>

      {/* Delta */}
      <div className="flex items-center gap-2 mb-3">
        {data.change !== 0 && (
          <div className={`flex items-center gap-1 ${isGood ? "text-emerald-400" : "text-rose-400"}`}>
            {data.change < 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
            <span className="text-xs font-semibold">{data.change > 0 ? "+" : ""}{data.change}</span>
          </div>
        )}
        <div className="flex gap-3 ml-auto">
          <span className="text-[10px] text-white/40">Low <span className="text-white/70 font-medium">{data.lowest}</span></span>
          <span className="text-[10px] text-white/40">Avg <span className="text-white/70 font-medium">{data.avg}</span></span>
          <span className="text-[10px] text-white/40">High <span className="text-white/70 font-medium">{data.highest}</span></span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-32 -mx-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.chartData} margin={{ top: 5, right: 8, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id={metric.gradient} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={metric.color} stopOpacity={0.15} />
                <stop offset="100%" stopColor={metric.color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fill: "#6B7280", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
            <Tooltip
              contentStyle={{
                background: "rgba(14,17,23,0.95)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 10,
              }}
              labelStyle={{ color: "#fff", fontSize: 11 }}
              formatter={(value: number) => [`${value} ${metric.unit}`, metric.label]}
            />
            <ReferenceLine y={data.avg} stroke="#6B7280" strokeDasharray="3 3" strokeOpacity={0.4} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={metric.color}
              strokeWidth={2}
              fill={`url(#${metric.gradient})`}
              dot={{ r: 2.5, fill: metric.color, strokeWidth: 0 }}
              activeDot={{ r: 4, fill: "#E5E7EB", stroke: metric.color, strokeWidth: 2 }}
              animationDuration={700}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export default function WeightDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [metrics, setMetrics] = useState<Record<string, MetricData>>({
    weight: emptyMetric,
    smm: emptyMetric,
    pbf: emptyMetric,
    ecw: emptyMetric,
  });
  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: logs } = await supabase
        .from("weight_logs")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("log_date", format(start, "yyyy-MM-dd"))
        .lte("log_date", format(end, "yyyy-MM-dd"))
        .order("log_date", { ascending: true });

      if (logs && logs.length > 0) {
        setMetrics({
          weight: buildMetric(logs, "weight_value"),
          smm: buildMetric(logs, "smm"),
          pbf: buildMetric(logs, "pbf"),
          ecw: buildMetric(logs, "ecw"),
        });
        setRecentLogs(logs.slice(-5).reverse());
      } else {
        setMetrics({ weight: emptyMetric, smm: emptyMetric, pbf: emptyMetric, ecw: emptyMetric });
        setRecentLogs([]);
      }
    };
    fetchData();
  }, [timeFilter]);

  return (
    <MobileLayout>
      <div className="min-h-screen pb-8" style={{ background: "linear-gradient(to bottom, #0E1117, #141822)" }}>
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-5">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/insights")}
              className="p-2 rounded-full bg-white/10"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </motion.button>
            <h1 className="text-xl font-bold text-white">InBody Insights</h1>
          </div>

          <div className="flex gap-2">
            {timeFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setTimeFilter(f.id)}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                style={{
                  background: timeFilter === f.id ? "rgba(34,211,238,0.2)" : "rgba(255,255,255,0.05)",
                  color: timeFilter === f.id ? "#22D3EE" : "rgba(255,255,255,0.5)",
                  border: timeFilter === f.id ? "1px solid rgba(34,211,238,0.3)" : "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Metric Charts */}
        <div className="px-4 space-y-4 mb-6">
          {METRICS.map((m) => (
            <MetricTrendCard key={m.key} metric={m} data={metrics[m.key]} />
          ))}
        </div>

        {/* Recent Logs */}
        <div className="px-4">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Entries</h3>
          <div className="space-y-2">
            {recentLogs.length > 0 ? (
              recentLogs.map((log, i) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="p-3 rounded-xl border border-white/10 flex flex-wrap gap-x-4 gap-y-1 items-center"
                  style={{ background: "rgba(255,255,255,0.04)" }}
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    <p className="text-sm text-white/60">{format(new Date(log.log_date), "MMM d, yyyy")}</p>
                  </div>
                  <span className="text-sm font-bold text-white ml-auto">{log.weight_value} lbs</span>
                  {log.smm && <span className="text-xs text-emerald-400">{log.smm} SMM</span>}
                  {log.pbf && <span className="text-xs text-orange-400">{log.pbf}% PBF</span>}
                  {log.ecw && <span className="text-xs text-indigo-400">{log.ecw} ECW</span>}
                </motion.div>
              ))
            ) : (
              <p className="text-sm text-white/40 text-center py-4">No entries yet</p>
            )}
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
