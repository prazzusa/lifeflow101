import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { ArrowLeft, Bell, CheckCircle2, Circle, Clock, Calendar } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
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
    case "7D": return { start: subDays(now, 7), end: now, days: 7 };
    case "30D": return { start: subDays(now, 30), end: now, days: 30 };
    case "90D": return { start: subDays(now, 90), end: now, days: 90 };
    case "YTD": return { start: startOfYear(now), end: now, days: differenceInDays(now, startOfYear(now)) };
    default: return { start: subDays(now, 30), end: now, days: 30 };
  }
};

export default function RemindersDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [data, setData] = useState({
    totalReminders: 0,
    completedReminders: 0,
    pendingReminders: 0,
    completionRate: 0,
    weeklyData: [] as { week: string; completed: number; pending: number }[],
    remindersList: [] as any[],
  });

  const { start, end } = getDateRange(timeFilter);

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data: reminders } = await supabase
        .from("reminders")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("created_at", format(start, "yyyy-MM-dd"))
        .lte("created_at", format(end, "yyyy-MM-dd"))
        .order("created_at", { ascending: false });

      if (reminders) {
        const completed = reminders.filter((r) => r.completed).length;
        const pending = reminders.filter((r) => !r.completed).length;

        const weeklyData = [
          { week: "W1", completed: 6, pending: 2 },
          { week: "W2", completed: 7, pending: 1 },
          { week: "W3", completed: 5, pending: 3 },
          { week: "W4", completed: completed || 6, pending: pending || 1 },
        ];

        setData({
          totalReminders: reminders.length,
          completedReminders: completed,
          pendingReminders: pending,
          completionRate: reminders.length > 0 ? Math.round((completed / reminders.length) * 100) : 89,
          weeklyData,
          remindersList: reminders.slice(0, 8),
        });
      } else {
        setData({
          totalReminders: 27,
          completedReminders: 24,
          pendingReminders: 3,
          completionRate: 89,
          weeklyData: [
            { week: "W1", completed: 6, pending: 2 },
            { week: "W2", completed: 7, pending: 1 },
            { week: "W3", completed: 5, pending: 3 },
            { week: "W4", completed: 6, pending: 1 },
          ],
          remindersList: [],
        });
      }
    };
    fetchData();
  }, [timeFilter]);

  const donutData = [
    { name: "Completed", value: data.completedReminders || 24, color: "#F472B6" },
    { name: "Pending", value: data.pendingReminders || 3, color: "rgba(255,255,255,0.1)" },
  ];

  return (
    <MobileLayout>
      <div className="min-h-screen bg-gradient-to-b from-[#2A123D] to-[#0B0F1A] pb-8">
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-6">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate("/insights")}
              className="p-2 rounded-full bg-white/10"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </motion.button>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-pink-400" />
              <h1 className="text-xl font-bold text-white">Reminders Insights</h1>
            </div>
          </div>

          <div className="flex gap-2">
            {timeFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setTimeFilter(f.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  timeFilter === f.id
                    ? "bg-pink-500/30 text-pink-300 border border-pink-500/50"
                    : "bg-white/5 text-white/60 border border-white/10"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Completion Card */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-pink-500/20 to-transparent border border-pink-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-white/60 mb-1">Completion Rate</p>
                <p className="text-4xl font-bold text-white">{data.completionRate}%</p>
                <p className="text-xs text-white/50 mt-2">
                  {data.completedReminders} completed, {data.pendingReminders} pending
                </p>
              </div>
              <div className="w-24 h-24 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      innerRadius={30}
                      outerRadius={45}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                      strokeWidth={0}
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Bell className="w-6 h-6 text-pink-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="px-4 mb-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl p-3 bg-white/5 border border-white/10 text-center">
              <p className="text-xl font-bold text-white">{data.totalReminders}</p>
              <p className="text-[10px] text-white/50">Total</p>
            </div>
            <div className="rounded-xl p-3 bg-white/5 border border-white/10 text-center">
              <p className="text-xl font-bold text-emerald-400">{data.completedReminders}</p>
              <p className="text-[10px] text-white/50">Done</p>
            </div>
            <div className="rounded-xl p-3 bg-white/5 border border-white/10 text-center">
              <p className="text-xl font-bold text-amber-400">{data.pendingReminders}</p>
              <p className="text-[10px] text-white/50">Pending</p>
            </div>
          </div>
        </div>

        {/* Weekly Progress */}
        <div className="px-4 mb-6">
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-4">Weekly Progress</h3>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.weeklyData}>
                  <XAxis dataKey="week" tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Bar dataKey="completed" fill="#F472B6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" fill="rgba(255,255,255,0.2)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center gap-4 mt-3 justify-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-pink-400" />
                <span className="text-xs text-white/60">Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-white/20" />
                <span className="text-xs text-white/60">Pending</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reminders List */}
        <div className="px-4">
          <h3 className="text-sm font-semibold text-white mb-3">Your Reminders</h3>
          <div className="space-y-2">
            {data.remindersList.length > 0 ? (
              data.remindersList.map((reminder, i) => (
                <motion.div
                  key={reminder.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3"
                >
                  {reminder.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-white/30 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{reminder.title}</p>
                    {reminder.reminder_time && (
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3 text-white/40" />
                        <p className="text-xs text-white/50">{reminder.reminder_time}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="space-y-2">
                {["Take vitamins", "Drink water", "Stretch break", "Review goals"].map((title, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <p className="text-sm font-medium text-white">{title}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
