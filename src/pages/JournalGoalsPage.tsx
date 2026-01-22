import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Target, Calendar, CalendarDays, CalendarRange, ChevronRight, ArrowLeft, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";

interface GoalCounts {
  weekly: number;
  monthly: number;
  yearly: number;
}

const goalPeriods = [
  {
    id: "weekly",
    icon: Calendar,
    title: "Weekly Goals",
    description: "Short-term wins",
    path: "/journal/goals/weekly",
    gradient: "from-[#10B981] to-[#34D399]",
  },
  {
    id: "monthly",
    icon: CalendarDays,
    title: "Monthly Goals",
    description: "Medium-term objectives",
    path: "/journal/goals/monthly",
    gradient: "from-[#6D5DF6] to-[#4F8BFF]",
  },
  {
    id: "yearly",
    icon: CalendarRange,
    title: "Yearly Goals",
    description: "Long-term vision",
    path: "/journal/goals/yearly",
    gradient: "from-[#F97316] to-[#FBBF24]",
  },
];

export default function JournalGoalsPage() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState<GoalCounts>({ weekly: 0, monthly: 0, yearly: 0 });

  useEffect(() => {
    const fetchCounts = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("goals")
        .select("goal_type")
        .eq("user_id", user.id)
        .eq("status", "active");

      if (data) {
        const newCounts: GoalCounts = { weekly: 0, monthly: 0, yearly: 0 };
        data.forEach((goal) => {
          const type = goal.goal_type as keyof GoalCounts;
          if (type in newCounts) {
            newCounts[type]++;
          }
        });
        setCounts(newCounts);
      }
    };

    fetchCounts();
  }, []);

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-[#6D5DF6]/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/journal")}
            className="p-2 -ml-2 rounded-full hover:bg-[rgba(255,255,255,0.06)]"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#6D5DF6]" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] bg-clip-text text-transparent">
              Set Goals
            </h1>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-1 ml-10">
          Define your objectives
        </p>
      </motion.header>

      <MobileContent className="space-y-4 px-4">
        {goalPeriods.map((period, index) => {
          const Icon = period.icon;
          const count = counts[period.id as keyof GoalCounts];
          return (
            <motion.button
              key={period.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.1 }}
              onClick={() => navigate(period.path)}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-[rgba(255,255,255,0.06)] rounded-3xl p-5 border border-[rgba(255,255,255,0.08)] text-left"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${period.gradient} flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-foreground">{period.title}</h3>
                  <p className="text-sm text-muted-foreground">{period.description}</p>
                  {count > 0 && (
                    <p className="text-xs text-[#6D5DF6] mt-1">
                      {count} active goal{count !== 1 ? "s" : ""}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-full bg-[rgba(109,93,246,0.2)]">
                    <Plus className="w-4 h-4 text-[#6D5DF6]" />
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
            </motion.button>
          );
        })}

        <div className="h-24" />
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
