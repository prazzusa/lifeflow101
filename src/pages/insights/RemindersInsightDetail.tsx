import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import {
  ChevronLeft,
  Bell,
  TrendingUp,
  ExternalLink,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { format, subDays, addDays, startOfWeek, isSameDay } from "date-fns";

export default function RemindersInsightDetail() {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [data, setData] = useState<{
    completionRate: number;
    totalReminders: number;
    completedReminders: number;
    pendingReminders: number;
    upcomingReminders: any[];
    weeklyData: any[];
  }>({
    completionRate: 89,
    totalReminders: 27,
    completedReminders: 24,
    pendingReminders: 3,
    upcomingReminders: [],
    weeklyData: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const thirtyDaysAgo = subDays(new Date(), 30);
      const { data: reminders } = await supabase
        .from("reminders")
        .select("*")
        .eq("user_id", session.session.user.id)
        .gte("created_at", format(thirtyDaysAgo, "yyyy-MM-dd"))
        .order("reminder_time", { ascending: true });

      if (reminders && reminders.length > 0) {
        const completed = reminders.filter((r) => r.completed);
        const pending = reminders.filter((r) => !r.completed);
        const completionRate = Math.round((completed.length / reminders.length) * 100);

        // Weekly breakdown
        const dayMap: Record<string, { total: number; completed: number }> = {};
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        reminders.forEach((r) => {
          const dayName = days[new Date(r.reminder_time).getDay()];
          if (!dayMap[dayName]) dayMap[dayName] = { total: 0, completed: 0 };
          dayMap[dayName].total += 1;
          if (r.completed) dayMap[dayName].completed += 1;
        });

        const weeklyData = days.map((day) => ({
          day,
          completed: dayMap[day]?.completed || 0,
          pending: (dayMap[day]?.total || 0) - (dayMap[day]?.completed || 0),
        }));

        // Upcoming reminders
        const upcomingReminders = pending.slice(0, 5).map((r) => ({
          id: r.id,
          title: r.title,
          time: format(new Date(r.reminder_time), "EEE, MMM d 'at' h:mm a"),
          urgent: r.urgent,
          icon: r.icon,
        }));

        setData({
          completionRate,
          totalReminders: reminders.length,
          completedReminders: completed.length,
          pendingReminders: pending.length,
          upcomingReminders,
          weeklyData,
        });
      } else {
        setData({
          completionRate: 89,
          totalReminders: 27,
          completedReminders: 24,
          pendingReminders: 3,
          upcomingReminders: [
            { id: "1", title: "Team standup", time: "Tomorrow at 9:00 AM", urgent: false, icon: "work" },
            { id: "2", title: "Dentist appointment", time: "Wed, Jan 10 at 2:00 PM", urgent: true, icon: "health" },
            { id: "3", title: "Call mom", time: "Thu, Jan 11 at 6:00 PM", urgent: false, icon: "personal" },
          ],
          weeklyData: [
            { day: "Sun", completed: 2, pending: 0 },
            { day: "Mon", completed: 5, pending: 1 },
            { day: "Tue", completed: 4, pending: 0 },
            { day: "Wed", completed: 3, pending: 1 },
            { day: "Thu", completed: 4, pending: 0 },
            { day: "Fri", completed: 3, pending: 1 },
            { day: "Sat", completed: 3, pending: 0 },
          ],
        });
      }
    };
    fetchData();
  }, []);

  const accentColor = "#EC4899";
  const pieData = [
    { name: "Completed", value: data.completedReminders, color: "#F472B6" },
    { name: "Pending", value: data.pendingReminders, color: "rgba(255,255,255,0.15)" },
  ];

  // Calendar generation
  const generateCalendarDays = () => {
    const start = startOfWeek(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1));
    const days = [];
    for (let i = 0; i < 35; i++) {
      days.push(addDays(start, i));
    }
    return days;
  };
  const calendarDays = generateCalendarDays();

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
              <Bell className="w-5 h-5" style={{ color: accentColor }} />
              <h1 className="text-xl font-bold text-white">Reminders Insights</h1>
            </div>
          </div>
        </div>

        <div className="px-4 space-y-4">
          {/* Main Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-gradient-to-br from-pink-500/20 to-transparent border border-pink-500/30 relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-30 bg-pink-500" />
            
            <div className="relative z-10 flex items-center gap-6">
              <div className="w-24 h-24 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={30}
                      outerRadius={45}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                      strokeWidth={0}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">{data.completionRate}%</span>
                </div>
              </div>
              <div>
                <p className="text-white/70 text-sm mb-1">Completion Rate</p>
                <p className="text-white text-2xl font-bold">{data.completedReminders} completed</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="w-4 h-4 text-pink-400" />
                  <span className="text-pink-400 text-sm font-medium">+12% vs last month</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <CheckCircle2 className="w-5 h-5 text-green-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.completedReminders}</p>
              <p className="text-xs text-white/50">completed</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <Clock className="w-5 h-5 text-yellow-400 mb-2" />
              <p className="text-2xl font-bold text-white">{data.pendingReminders}</p>
              <p className="text-xs text-white/50">pending</p>
            </motion.div>
          </div>

          {/* Weekly Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-4">Weekly Activity</h3>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.weeklyData}>
                  <XAxis dataKey="day" tick={{ fill: "#8B87A6", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Bar dataKey="completed" stackId="a" fill="#F472B6" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="pending" stackId="a" fill="rgba(255,255,255,0.15)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Mini Calendar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <Calendar className="w-4 h-4 text-pink-400" />
                {format(currentMonth, "MMMM yyyy")}
              </h3>
            </div>
            
            <div className="grid grid-cols-7 gap-1 mb-2">
              {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
                <div key={i} className="text-[10px] text-white/40 text-center">{day}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, i) => {
                const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
                const isToday = isSameDay(day, new Date());
                return (
                  <div
                    key={i}
                    className={`aspect-square flex items-center justify-center text-xs rounded ${
                      !isCurrentMonth ? "opacity-30" : ""
                    } ${isToday ? "bg-pink-500/30 text-pink-300" : "text-white/60"}`}
                  >
                    {day.getDate()}
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Upcoming Reminders */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-2xl bg-white/5 border border-white/10"
          >
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-pink-400" />
              Upcoming Reminders
            </h3>
            <div className="space-y-3">
              {data.upcomingReminders.map((reminder) => (
                <div key={reminder.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    reminder.urgent ? "bg-red-500/20" : "bg-pink-500/20"
                  }`}>
                    {reminder.urgent ? (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    ) : (
                      <Bell className="w-5 h-5 text-pink-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium text-sm">{reminder.title}</p>
                    <p className="text-white/50 text-xs">{reminder.time}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/30" />
                </div>
              ))}
            </div>
          </motion.div>

          {/* Export */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-white/60"
          >
            <ExternalLink className="w-4 h-4" />
            Export Reminders Data
          </motion.button>
        </div>
      </div>
      <BottomNav />
    </MobileLayout>
  );
}
