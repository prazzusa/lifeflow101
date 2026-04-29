import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Target, BookOpen, Sparkles, ChevronRight, Calendar, BarChart3, Sunrise } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { JournalInsightsPanel } from "@/components/journal/JournalInsightsPanel";
import { PullToRefresh } from "@/components/PullToRefresh";

interface Goal {
  id: string;
  title: string;
  status: string;
  goal_type: string;
}

interface Reflection {
  id: string;
  content: string;
  mood: string | null;
  period: string;
  reflection_date: string;
}

const journalOptions = [
  {
    id: "goals",
    icon: Target,
    title: "Set Goals",
    description: "Plan what you'll achieve",
    path: "/journal/goals",
    gradient: "from-[#6D5DF6] to-[#4F8BFF]",
  },
  {
    id: "reflect",
    icon: BookOpen,
    title: "Reflect",
    description: "Capture progress & feelings",
    path: "/journal/reflect",
    gradient: "from-[#F97316] to-[#FBBF24]",
  },
  {
    id: "morning",
    icon: Sunrise,
    title: "Morning Mindset",
    description: "Start your day with intention",
    path: "/journal/morning-mindset",
    gradient: "from-[#F59E0B] to-[#FB923C]",
  },
  {
    id: "insights",
    icon: BarChart3,
    title: "Insights",
    description: "See your progress & trends",
    path: "/journal/insights",
    gradient: "from-[#10B981] to-[#34D399]",
  },
];

const moodEmojis: Record<string, string> = {
  "Great": "😊",
  "Good": "🙂",
  "Okay": "😐",
  "Low": "😔",
  "Tough": "😢",
};

const periodLabels: Record<string, string> = {
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
  daily: "Daily",
};

export default function JournalHomePage() {
  const navigate = useNavigate();
  const [recentGoals, setRecentGoals] = useState<Goal[]>([]);
  const [recentReflections, setRecentReflections] = useState<Reflection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecentData();
  }, []);

  const fetchRecentData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setIsLoading(false);
      return;
    }

    const [goalsResult, reflectionsResult] = await Promise.all([
      supabase
        .from("goals")
        .select("id, title, status, goal_type")
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("reflections")
        .select("id, content, mood, period, reflection_date")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(3),
    ]);

    if (goalsResult.data) {
      setRecentGoals(goalsResult.data);
    }
    if (reflectionsResult.data) {
      setRecentReflections(reflectionsResult.data);
    }
    setIsLoading(false);
  };

  const formatReflectionDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr), "MMM d");
    } catch {
      return dateStr;
    }
  };

  const truncateContent = (content: string, maxLength: number = 80) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength).trim() + "...";
  };

  return (
    <MobileLayout>
     <PullToRefresh onRefresh={fetchRecentData}>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-[#6D5DF6]/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#6D5DF6]" />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] bg-clip-text text-transparent">
            Journal
          </h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Track your journey and growth
        </p>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Loading skeletons */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 rounded-3xl bg-white/5 animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && (
        <>
        {/* Navigation Cards */}
        <div className="space-y-4">
          {journalOptions.map((option, index) => {
            const Icon = option.icon;
            return (
              <motion.button
                key={option.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
                onClick={() => navigate(option.path)}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-[rgba(255,255,255,0.06)] rounded-3xl p-6 border border-[rgba(255,255,255,0.08)] text-left"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${option.gradient} flex items-center justify-center`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground">{option.title}</h3>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Journal Insights Panel */}
        <JournalInsightsPanel />

        {/* Recent Goals Section */}
        {recentGoals.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <Target className="w-4 h-4 text-[#6D5DF6]" />
                Active Goals
              </h2>
              <button
                onClick={() => navigate("/journal/goals")}
                className="text-xs text-[#6D5DF6] hover:underline"
              >
                View all
              </button>
            </div>
            <div className="space-y-2">
              {recentGoals.map((goal, index) => (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + index * 0.05 }}
                  onClick={() => navigate(`/journal/goals/${goal.goal_type}`)}
                  className="bg-[rgba(255,255,255,0.04)] rounded-xl p-3 border border-[rgba(255,255,255,0.06)] flex items-center gap-3 cursor-pointer hover:bg-[rgba(255,255,255,0.06)] transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-[#6D5DF6]/20 flex items-center justify-center">
                    <Target className="w-4 h-4 text-[#6D5DF6]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{goal.title}</p>
                    <p className="text-xs text-muted-foreground">{periodLabels[goal.goal_type] || goal.goal_type}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recent Reflections Section */}
        {recentReflections.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#F97316]" />
                Recent Reflections
              </h2>
              <button
                onClick={() => navigate("/journal/reflect")}
                className="text-xs text-[#F97316] hover:underline"
              >
                View all
              </button>
            </div>
            <div className="space-y-2">
              {recentReflections.map((reflection, index) => (
                <motion.div
                  key={reflection.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.45 + index * 0.05 }}
                  onClick={() => navigate(`/journal/reflect/${reflection.period}`)}
                  className="bg-[rgba(255,255,255,0.04)] rounded-xl p-3 border border-[rgba(255,255,255,0.06)] cursor-pointer hover:bg-[rgba(255,255,255,0.06)] transition-colors"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {formatReflectionDate(reflection.reflection_date)} · {periodLabels[reflection.period] || reflection.period}
                    </span>
                    {reflection.mood && (
                      <span className="ml-auto text-sm">
                        {moodEmojis[reflection.mood] || ""}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-foreground/80 line-clamp-2">
                    {truncateContent(reflection.content)}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Empty state when nothing exists */}
        {!isLoading && recentGoals.length === 0 && recentReflections.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center py-8"
          >
            <Sparkles className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">
              Start your journal journey by setting goals or writing a reflection
            </p>
          </motion.div>
        )}

        <div className="h-24" />
        </>
        )}
      </MobileContent>
     </PullToRefresh>

      <BottomNav />
    </MobileLayout>
  );
}
