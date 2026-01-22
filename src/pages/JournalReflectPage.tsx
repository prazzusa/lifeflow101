import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Sun, Calendar, CalendarDays, ChevronRight, ArrowLeft, PenLine } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

interface LastReflections {
  daily: string | null;
  weekly: string | null;
  monthly: string | null;
}

const reflectPeriods = [
  {
    id: "daily",
    icon: Sun,
    title: "Daily Reflection",
    description: "End your day mindfully",
    path: "/journal/reflect/daily",
    gradient: "from-[#FBBF24] to-[#F97316]",
  },
  {
    id: "weekly",
    icon: Calendar,
    title: "Weekly Reflection",
    description: "Review your week",
    path: "/journal/reflect/weekly",
    gradient: "from-[#6D5DF6] to-[#4F8BFF]",
  },
  {
    id: "monthly",
    icon: CalendarDays,
    title: "Monthly Reflection",
    description: "Celebrate your progress",
    path: "/journal/reflect/monthly",
    gradient: "from-[#10B981] to-[#34D399]",
  },
];

export default function JournalReflectPage() {
  const navigate = useNavigate();
  const [lastReflections, setLastReflections] = useState<LastReflections>({
    daily: null,
    weekly: null,
    monthly: null,
  });

  useEffect(() => {
    const fetchLastReflections = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const periods = ["daily", "weekly", "monthly"] as const;
      const newLastReflections: LastReflections = { daily: null, weekly: null, monthly: null };

      for (const period of periods) {
        const { data } = await supabase
          .from("reflections")
          .select("reflection_date")
          .eq("user_id", user.id)
          .eq("period", period)
          .order("reflection_date", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data) {
          newLastReflections[period] = data.reflection_date;
        }
      }

      setLastReflections(newLastReflections);
    };

    fetchLastReflections();
  }, []);

  const formatLastDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return format(new Date(dateStr), "MMM d, yyyy");
  };

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-[#F97316]/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/journal")}
            className="p-2 -ml-2 rounded-full hover:bg-[rgba(255,255,255,0.06)]"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#F97316]" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-[#F97316] to-[#FBBF24] bg-clip-text text-transparent">
              Reflect
            </h1>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-1 ml-10">
          Capture your thoughts
        </p>
      </motion.header>

      <MobileContent className="space-y-4 px-4">
        {reflectPeriods.map((period, index) => {
          const Icon = period.icon;
          const lastDate = formatLastDate(lastReflections[period.id as keyof LastReflections]);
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
                  {lastDate && (
                    <p className="text-xs text-[#F97316] mt-1">
                      Last: {lastDate}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-full bg-[rgba(249,115,22,0.2)]">
                    <PenLine className="w-4 h-4 text-[#F97316]" />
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
