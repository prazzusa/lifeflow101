import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { LifeRing, LifeRingLegend } from "@/components/LifeRing";
import { HabitProgressCard } from "@/components/HabitProgressCard";
import { CompletedToday } from "@/components/CompletedToday";
import { DailySnapshot } from "@/components/DailySnapshot";
import { BottomNav } from "@/components/BottomNav";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { NewUserWelcomeScreen } from "@/components/NewUserWelcomeScreen";
import { InteractiveTour } from "@/components/InteractiveTour";
import { Bell, Sparkles, CheckSquare, Dumbbell, Apple, Heart, } from "lucide-react";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";
import { getUserScopedItem, setUserScopedItem, removeUserScopedItem } from "@/lib/userStorage";

const moodColors: Record<string, string> = {
  drained: "#6A6D9E",
  tired: "#5C7CFA",
  okay: "#4CAF8C",
  good: "#F2C94C",
  great: "#F2994A",
};

interface Habit {
  id: string;
  title: string;
  icon: string;
  category: "personal" | "professional" | "fitness" | "financial";
  completed: boolean;
  note?: string;
  progress?: number;
}

const categoryColors: Record<string, string> = {
  fitness: "hsl(142, 71%, 45%)",
  personal: "hsl(220, 100%, 60%)",
  financial: "hsl(38, 92%, 50%)",
  professional: "hsl(263, 70%, 65%)",
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function getBehaviorInsight(habits: Habit[]): string {
  const completedToday = habits.filter((h) => h.completed).length;

  if (completedToday > 0) {
    return `You've already completed ${completedToday} ${completedToday === 1 ? "habit" : "habits"} today.`;
  }

  if (habits.length > 0) {
    return "Your habits are starting to take shape.";
  }

  return "Start with one small habit you can commit to today.";
}

// Detect persona from profile data
type PersonaType = "balanced" | "fitness-focused" | "professional-driven" | "wellness-seeker" | "holistic-achiever" | "getting-started";

function detectPersonaFromProfile(profile: {
  focusAreas: string[];
  experience: string | null;
}): PersonaType {
  const { focusAreas, experience } = profile;
  
  if (focusAreas.length === 3) return "holistic-achiever";
  if (focusAreas.length === 1) {
    if (focusAreas.includes("fitness")) return "fitness-focused";
    if (focusAreas.includes("professional")) return "professional-driven";
    if (focusAreas.includes("personal")) return "wellness-seeker";
  }
  if (focusAreas.length === 2) return "balanced";
  if (experience === "fresh" || experience === null) return "getting-started";
  
  return "balanced";
}

function getPersonaBasedHabitSuggestions(
  personaType: PersonaType,
  focusAreas: string[],
  personalHabits: string[],
  professionalHabits: string[]
): Habit[] {
  const suggestions: Habit[] = [];
  
  switch (personaType) {
    case "fitness-focused":
      suggestions.push(
        { id: "f1", title: "30 min movement", icon: "🏃", category: "fitness", completed: false },
        { id: "f2", title: "Drink 8 glasses water", icon: "💧", category: "fitness", completed: false },
        { id: "f3", title: "Track workout", icon: "📊", category: "fitness", completed: false }
      );
      break;
    case "professional-driven":
      if (professionalHabits.includes("focus")) {
        suggestions.push({ id: "w1", title: "Deep work session", icon: "🎯", category: "professional", completed: false });
      }
      if (professionalHabits.includes("schedule")) {
        suggestions.push({ id: "w2", title: "Plan tomorrow", icon: "📋", category: "professional", completed: false });
      }
      if (suggestions.length === 0) {
        suggestions.push({ id: "w0", title: "Complete top priority", icon: "✅", category: "professional", completed: false });
      }
      break;
    case "wellness-seeker":
      if (personalHabits.includes("morning")) {
        suggestions.push({ id: "p2", title: "Morning routine", icon: "☀️", category: "personal", completed: false });
      }
      if (personalHabits.includes("stress")) {
        suggestions.push({ id: "p3", title: "10 min meditation", icon: "🧘", category: "personal", completed: false });
      }
      if (suggestions.length === 0) {
        suggestions.push({ id: "p0", title: "Daily reflection", icon: "📝", category: "personal", completed: false });
      }
      break;
    case "holistic-achiever":
      if (focusAreas.includes("personal")) {
        suggestions.push({ id: "p2", title: "Morning routine", icon: "☀️", category: "personal", completed: false });
      }
      if (focusAreas.includes("fitness")) {
        suggestions.push({ id: "f1", title: "30 min movement", icon: "🏃", category: "fitness", completed: false });
      }
      if (focusAreas.includes("professional")) {
        suggestions.push({ id: "w1", title: "Deep work session", icon: "🎯", category: "professional", completed: false });
      }
      break;
    case "getting-started":
      suggestions.push(
        { id: "1", title: "5 min morning meditation", icon: "🧘", category: "personal", completed: false },
        { id: "2", title: "10 min walk", icon: "🚶", category: "fitness", completed: false }
      );
      break;
    default:
      suggestions.push(
        { id: "1", title: "Morning meditation", icon: "🧘", category: "personal", completed: false },
        { id: "2", title: "30 min walk", icon: "🚶", category: "fitness", completed: false }
      );
      break;
  }
  
  return suggestions;
}

const quickActions = [
  {
    id: "habit",
    icon: CheckSquare,
    title: "Start a Habit",
    description: "Set a small goal and check in daily.",
    gradient: "action-card-habit",
    path: "/add-habit",
  },
  {
    id: "workout",
    icon: Dumbbell,
    title: "Log Your Workout",
    description: "Track your activity and see progress.",
    gradient: "action-card-workout",
    path: "/fitness/log-workout",
  },
  {
    id: "nutrition",
    icon: Apple,
    title: "Track Your Nutrition",
    description: "Understand your eating patterns.",
    gradient: "action-card-nutrition",
    path: "/fitness/log-food",
  },
  {
    id: "reflect",
    icon: Heart,
    title: "Reflect Your Day",
    description: "Take a moment to reflect",
    gradient: "action-card-reflect",
    path: "/reflect",
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { profile, isLoading, hasFitness, hasPersonal, hasProfessional } = useUserProfile();
  
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitsInitialized, setHabitsInitialized] = useState(false);
  const [habitsLoading, setHabitsLoading] = useState(true);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [todayMood, setTodayMood] = useState<string | null>(null);
  const [snapshotDelta, setSnapshotDelta] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Fetch current user + today's check-in mood
  useEffect(() => {
    const bootstrapUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setAuthChecked(true);
        navigate("/welcome");
        return;
      }

      setUserId(user.id);
      setAuthChecked(true);

      const today = new Date().toISOString().split("T")[0];
      const { data } = await supabase
        .from("check_ins")
        .select("mood")
        .eq("user_id", user.id)
        .eq("check_in_date", today)
        .maybeSingle();

      if (data?.mood) {
        setTodayMood(data.mood);
      }
    };

    bootstrapUser();
  }, [navigate]);

  useEffect(() => {
    if (!userId) return;
    const shouldStartTour = getUserScopedItem("goals360_start_tour", userId);
    if (shouldStartTour === "true") {
      setIsTourOpen(true);
      removeUserScopedItem("goals360_start_tour", userId);
    }
  }, [userId]);

  useEffect(() => {
    const fetchHabits = async () => {
      if (isLoading || habitsInitialized || !userId) return;
      setHabitsLoading(true);
      try {
        const { data, error } = await supabase
          .from("habits")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (error) throw error;

        const progressMap = JSON.parse(
          getUserScopedItem("goals360_habit_progress", userId) || "{}"
        ) as Record<string, number>;

        const mappedHabits: Habit[] = (data || []).map((h) => ({
          id: h.id,
          title: h.title,
          icon: h.icon,
          category: h.category as Habit["category"],
          completed: h.completed,
          note: h.note || undefined,
          progress: h.completed ? 100 : (progressMap[h.id] ?? 0),
        }));

        setHabits(mappedHabits);
      } catch (error) {
        console.error("Error loading habits:", error);
        toast({
          title: "Couldn't load habits",
          description: "Please refresh and try again.",
          variant: "destructive",
        });
      } finally {
        setHabitsInitialized(true);
        setHabitsLoading(false);
      }
    };

    fetchHabits();
  }, [isLoading, habitsInitialized, userId, toast]);

  const { toast } = useToast();

  const behaviorInsight = getBehaviorInsight(habits);
  const personaType = detectPersonaFromProfile({
    focusAreas: profile.focusAreas,
    experience: profile.experience,
  });

  const handleSetProgress = (id: string, progress: number) => {
    if (!userId) {
      toast({
        title: "Sign in required",
        description: "Please sign in to update habits.",
        variant: "destructive",
      });
      return;
    }

    setHabits(prev => prev.map(h => h.id === id ? { ...h, progress } : h));
    const progressMap = JSON.parse(
      getUserScopedItem("goals360_habit_progress", userId) || "{}"
    ) as Record<string, number>;
    progressMap[id] = progress;
    setUserScopedItem("goals360_habit_progress", userId, JSON.stringify(progressMap));
  };

  const handleComplete = (id: string) => {
    if (!userId) {
      toast({
        title: "Sign in required",
        description: "Please sign in to update habits.",
        variant: "destructive",
      });
      return;
    }

    const prevSnapshot = JSON.parse(JSON.stringify(habits));
    const habit = habits.find(h => h.id === id);
    if (!habit) return;

    // mark complete
    setHabits(prev => prev.map(h => h.id === id ? { ...h, completed: true, progress: 100 } : h));

    // Haptic feedback
    if (Capacitor.isNativePlatform()) {
      Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    } else {
      navigator.vibrate?.(50);
    }

    // Persist completion
    supabase
      .from("habits")
      .update({ completed: true, completed_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", userId)
      .then(({ error }) => {
        if (error) throw error;

        const progressMap = JSON.parse(
          getUserScopedItem("goals360_habit_progress", userId) || "{}"
        ) as Record<string, number>;
        progressMap[id] = 100;
        setUserScopedItem("goals360_habit_progress", userId, JSON.stringify(progressMap));
      })
      .catch(() => {
        setHabits(prevSnapshot);
        toast({
          title: "Couldn't update habit",
          description: "Please try again.",
          variant: "destructive",
        });
      });

    // Show undo toast
    const t = toast({
      title: "Marked complete",
      description: habit.title,
      action: (
        <ToastAction altText="Undo habit completion" onClick={() => {
          setHabits(prevSnapshot);
          t.dismiss && t.dismiss();
        }}>
          Undo
        </ToastAction>
      ),
    });
  };

  const calculateProgress = (category: string) => {
    const categoryHabits = habits.filter((h) => h.category === category);
    if (categoryHabits.length === 0) return 0;
    const completed = categoryHabits.filter((h) => h.completed).length;
    return Math.round((completed / categoryHabits.length) * 100);
  };

  const habitsProgress = calculateProgress("personal") || (hasPersonal ? 0 : 60);
  const fitnessProgress = calculateProgress("fitness") || (hasFitness ? 0 : 40);
  const focusProgress = calculateProgress("professional") || (hasProfessional ? 0 : 50);

  const habitProgressData = habits.map((h) => ({
    id: h.id,
    title: h.title,
    icon: h.icon,
    progress: h.progress ?? (h.completed ? 100 : 0),
    color: categoryColors[h.category],
    completed: h.completed,
    category: h.category,
  }));

  const completedItems = habits
    .filter((h) => h.completed)
    .map((h) => ({
      id: h.id,
      title: h.title,
      icon: h.icon,
      time: "Earlier today",
    }));

  const totalHabits = habits.length;
  const completedCount = completedItems.length;
  const todayCompletion = totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0;
  const reflectionCount = habits.filter((h) => h.category === "personal" && h.completed).length;
  const hasFinancialFocus = profile.focusAreas.includes("financial");

  useEffect(() => {
    if (!habitsInitialized || isLoading || !userId) return;
    try {
      const prev = getUserScopedItem("goals360_daily_snapshot_prev_completion", userId);
      const prevValue = prev ? parseInt(prev, 10) : null;
      if (prevValue !== null && !Number.isNaN(prevValue)) {
        setSnapshotDelta(todayCompletion - prevValue);
      } else {
        setSnapshotDelta(0);
      }
      setUserScopedItem("goals360_daily_snapshot_prev_completion", userId, String(todayCompletion));
    } catch {
      setSnapshotDelta(0);
    }
  }, [todayCompletion, habitsInitialized, isLoading, userId]);

  const isNewUser = habits.length === 0 && !isLoading && habitsInitialized && !habitsLoading;
  
  const handleNeedHelpSettingHabits = () => {
    const suggestions = getPersonaBasedHabitSuggestions(
      personaType,
      profile.focusAreas,
      profile.personalHabits || [],
      profile.professionalHabits || []
    );
    
    if (userId) {
      setUserScopedItem("goals360_habit_suggestions", userId, JSON.stringify({
      suggestions,
      personaType,
      message: `Based on your ${personaType.replace("-", " ")} profile, here are some personalized habit suggestions:`
      }));
    }
    
    navigate("/add-habit");
  };

  if (!authChecked) {
    return null;
  }

  if (isNewUser) {
    return <NewUserWelcomeScreen />;
  }

  if (!habitsInitialized || isLoading || habitsLoading) {
    return null;
  }

  return (
    <MobileLayout className="cosmic-bg">
      {/* Header / Hero */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-4 flex items-start justify-between relative z-10 rounded-b-3xl"
        style={{ background: "linear-gradient(180deg, #2A123D, #0B0F1A)" }}
      >
        <div className="max-w-[75%]">
          <motion.div
            className="flex items-center gap-2 mb-1"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            <p className="text-[24px] font-semibold text-white tracking-[-0.03em]">
              {getGreeting()} ✨
            </p>
            {todayMood && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.16 }}
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: moodColors[todayMood] || "#4CAF8C",
                  boxShadow: `0 0 8px ${moodColors[todayMood] || "#4CAF8C"}66`,
                }}
                title={`Today's mood: ${todayMood}`}
              />
            )}
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="text-[15px] font-medium text-[#B8B3D6] max-w-[90%]"
          >
            {behaviorInsight}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="text-[14px] font-normal text-[#8F8AA8] leading-relaxed mt-2"
          >
            Keep taking it one step at a time.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="text-[14px] font-normal text-[#8F8AA8] leading-relaxed"
          >
            Small steps lead to big change.
          </motion.p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button
            className="relative w-10 h-10 rounded-full bg-card/50 backdrop-blur-xl flex items-center justify-center border border-border/30"
            whileTap={{ scale: 0.95 }}
          >
            <Bell className="w-5 h-5 text-foreground" />
            <motion.div
              className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-destructive"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 6 }}
            />
          </motion.button>
          <motion.div
            className="w-11 h-11 rounded-full bg-gradient-to-br from-accent to-primary p-0.5"
            whileTap={{ scale: 0.95 }}
          >
            <div className="w-full h-full rounded-full bg-card flex items-center justify-center text-lg font-semibold text-foreground">
              👤
            </div>
          </motion.div>
        </div>
      </motion.header>

      <MobileContent className="space-y-6 relative z-10">
        {/* Life Ring Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col items-center py-6"
          data-tour="life-ring"
        >
          <div className="relative">
            <div className="absolute inset-0 blur-3xl opacity-40 glow-ring rounded-full" />
            <LifeRing
              habits={habitsProgress}
              fitness={fitnessProgress}
              focus={focusProgress}
              size={220}
            />
          </div>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-title font-semibold text-foreground mt-4"
          >
            Your Balance in Progress
          </motion.p>
          
          <LifeRingLegend />
        </motion.div>

        {/* Quick Action Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="grid grid-cols-2 gap-3"
        >
          {quickActions.map((action, index) => (
            <motion.button
              key={action.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className={`action-card ${action.gradient} text-left`}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(action.path)}
            >
              <action.icon className="w-7 h-7 text-white mb-2" />
              <h3 className="text-body font-semibold text-white leading-tight">
                {action.title}
              </h3>
              <p className="text-micro text-white/70 mt-1 leading-snug">
                {action.description}
              </p>
            </motion.button>
          ))}
        </motion.div>

        {/* Today's Habits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          data-tour="habits"
        >
          <HabitProgressCard 
            habits={habitProgressData} 
            onSetProgress={handleSetProgress}
            onComplete={handleComplete}
            onNeedHelp={handleNeedHelpSettingHabits}
          />
        </motion.div>

        {/* Completed Today */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          <CompletedToday items={completedItems} />
        </motion.div>

        {/* Daily Snapshot */}
        <DailySnapshot
          personaType={personaType}
          habitsCompletion={todayCompletion}
          habitsDelta={snapshotDelta}
          hasFitness={hasFitness}
          hasPersonal={hasPersonal}
          hasProfessional={hasProfessional}
          hasFinancial={hasFinancialFocus}
          weightValue={profile.currentWeightValue}
          weightUnit={profile.currentWeightUnit}
          reflectionCount={reflectionCount}
          onViewDetails={() => navigate("/insights")}
        />

        {/* Bottom spacing for nav */}
        <div className="h-24" />
      </MobileContent>

      <FloatingActionButton />
      <BottomNav />
      <InteractiveTour isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} />
    </MobileLayout>
  );
}
