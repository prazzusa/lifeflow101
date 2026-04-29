import { motion } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { LifeRing, LifeRingLegend } from "@/components/LifeRing";
import { HabitProgressCard } from "@/components/HabitProgressCard";
import { CompletedToday } from "@/components/CompletedToday";
import { DailySnapshot } from "@/components/DailySnapshot";
import { GoalReminderCard } from "@/components/GoalReminderCard";
import { NotificationCenter } from "@/components/NotificationCenter";
import { UserControlCenter } from "@/components/UserControlCenter";
import { BottomNav } from "@/components/BottomNav";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { NewUserWelcomeScreen } from "@/components/NewUserWelcomeScreen";
import { InteractiveTour } from "@/components/InteractiveTour";
import { MemoryLaneCard } from "@/components/MemoryLaneCard";
import { Bell, Sparkles, CheckSquare, Dumbbell, Apple, Heart } from "lucide-react";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAdaptiveSuggestions } from "@/hooks/useAdaptiveSuggestions";
import { useGoals } from "@/hooks/useGoals";
import { useNotifications } from "@/hooks/useNotifications";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";
import { TrialBanner } from "@/components/TrialBanner";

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

function getTimeOfDay(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

function isLikelyUuid(value: string) {
  return /^[0-9a-fA-F-]{36}$/.test(value);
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
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [todayMood, setTodayMood] = useState<string | null>(null);
  const [snapshotDelta, setSnapshotDelta] = useState(0);
  const [newBadge, setNewBadge] = useState<{ name: string; icon: string } | null>(null);
  const [showBadgeBanner, setShowBadgeBanner] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showControlCenter, setShowControlCenter] = useState(false);

  // Fetch today's check-in mood
  useEffect(() => {
    const fetchTodayMood = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const today = new Date().toISOString().split('T')[0];
      const { data } = await supabase
        .from('check_ins')
        .select('mood')
        .eq('user_id', user.id)
        .eq('check_in_date', today)
        .maybeSingle();
      
      if (data?.mood) {
        setTodayMood(data.mood);
      }
    };
    fetchTodayMood();
  }, []);

  useEffect(() => {
    const shouldStartTour = localStorage.getItem("goals360_start_tour");
    if (shouldStartTour === "true") {
      setIsTourOpen(true);
      localStorage.removeItem("goals360_start_tour");
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !habitsInitialized) {
      const saved = localStorage.getItem("goals360_habits");
      if (saved) {
        const parsedHabits = JSON.parse(saved).map((h:any) => ({
          ...h,
          progress: h.progress ?? 0,
          completed: h.completed ?? false,
          streak: h.streak ?? 0,
        }));
        setHabits(parsedHabits.length > 0 ? parsedHabits : []);
      } else {
        setHabits([]);
      }
      setHabitsInitialized(true);
    }
  }, [isLoading, habitsInitialized]);

  useEffect(() => {
    if (habitsInitialized && habits.length > 0) {
      localStorage.setItem("goals360_habits", JSON.stringify(habits));
    }
  }, [habits, habitsInitialized]);

  const { toast } = useToast();

  const behaviorInsight = getBehaviorInsight(habits);
  const personaType = (profile.personaOverride || detectPersonaFromProfile({
    focusAreas: profile.focusAreas,
    experience: profile.experience,
  })) as PersonaType;

  const personaSuggestions = useMemo(
    () =>
      getPersonaBasedHabitSuggestions(
        personaType,
        profile.focusAreas,
        profile.personalHabits || [],
        profile.professionalHabits || []
      ),
    [personaType, profile.focusAreas, profile.personalHabits, profile.professionalHabits]
  );

  const { suggestions: adaptiveSuggestions } = useAdaptiveSuggestions({
    personaType,
    focusAreas: profile.focusAreas,
    personalHabits: profile.personalHabits,
    professionalHabits: profile.professionalHabits,
  });

  const adaptiveSuggestionsAsHabits = useMemo(
    () =>
      adaptiveSuggestions.map((suggestion) => ({
        ...suggestion,
        completed: false,
      })),
    [adaptiveSuggestions]
  );

  const mergedSuggestions = useMemo(() => {
    const combined = [...adaptiveSuggestionsAsHabits, ...personaSuggestions];
    const unique = new Map<string, Habit>();
    combined.forEach((suggestion, index) => {
      const key = suggestion.title.toLowerCase();
      if (!unique.has(key)) {
        unique.set(key, { ...suggestion, id: suggestion.id || `s-${index}` });
      }
    });
    return Array.from(unique.values()).slice(0, 4);
  }, [adaptiveSuggestions, personaSuggestions]);

  const { goals } = useGoals();
  const { notifications, setNotifications, unreadCount } = useNotifications();
  const primaryGoal = goals[0];
  const goalMetrics = useMemo(() => {
    if (!primaryGoal || !primaryGoal.end_date) return null;
    const startDate = new Date(primaryGoal.start_date);
    const endDate = new Date(primaryGoal.end_date);
    const now = new Date();
    const totalDays = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / 86400000));
    const elapsedDays = Math.max(1, Math.ceil((now.getTime() - startDate.getTime()) / 86400000));
    const expectedProgress = Math.min(1, elapsedDays / totalDays);
    const safeTarget = Math.max(1, primaryGoal.target_value);
    const actualProgress = Math.min(1, primaryGoal.current_value / safeTarget);
    const probability = Math.max(0, Math.min(100, Math.round((actualProgress / expectedProgress) * 100)));
    const status = actualProgress + 0.05 < expectedProgress ? "at_risk" : "on_track";
    const progressPercent = Math.round(actualProgress * 100);
    const suggestion =
      status === "at_risk"
        ? "Consider raising your daily target or splitting the goal into smaller milestones."
        : "You are on pace. Keep your current rhythm to stay on track.";
    return { probability, status, progressPercent, suggestion };
  }, [primaryGoal]);

  const handleAdjustGoal = async () => {
    if (!primaryGoal || !primaryGoal.end_date) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const remaining = Math.max(0, primaryGoal.target_value - primaryGoal.current_value);
    const now = new Date();
    const endDate = new Date(primaryGoal.end_date);
    const midDate = new Date((now.getTime() + endDate.getTime()) / 2);

    const subGoal = {
      user_id: user.id,
      title: `${primaryGoal.title} (Phase 1)`,
      category: primaryGoal.category,
      target_value: Math.max(1, Math.round(remaining / 2)),
      current_value: 0,
      unit: primaryGoal.unit,
      start_date: now.toISOString().split("T")[0],
      end_date: midDate.toISOString().split("T")[0],
      parent_goal_id: primaryGoal.id,
      adjusted_target_value: primaryGoal.target_value,
      adjustment_reason: "Auto-split goal after risk detection",
      status: "active",
    };

    await supabase.from("goals").insert(subGoal);
  };

  const handleSetProgress = (id: string, progress: number) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, progress } : h));
  };

  const handleComplete = (id: string) => {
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

    // Log habit completion context when authenticated
    supabase.auth.getUser().then(({ data }) => {
      const user = data?.user;
      if (!user) return;
      const now = new Date();
      supabase.from("habit_events").insert({
        user_id: user.id,
        habit_id: isLikelyUuid(habit.id) ? habit.id : null,
        habit_title: habit.title,
        event_date: now.toISOString().split("T")[0],
        event_time: now.toTimeString().slice(0, 8),
        weekday: now.toLocaleDateString("en-US", { weekday: "long" }),
        time_of_day: getTimeOfDay(now),
        event_type: "completed",
      });

      supabase
        .from("virtual_pets")
        .select("id, health")
        .eq("user_id", user.id)
        .maybeSingle()
        .then(({ data: pet }) => {
          if (!pet) return;
          const nextHealth = Math.min(100, (pet.health || 70) + 2);
          supabase
            .from("virtual_pets")
            .update({ health: nextHealth, last_updated: now.toISOString() })
            .eq("id", pet.id);
        });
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
    if (!habitsInitialized || isLoading) return;
    try {
      const prev = localStorage.getItem("goals360_daily_snapshot_prev_completion");
      const prevValue = prev ? parseInt(prev, 10) : null;
      if (prevValue !== null && !Number.isNaN(prevValue)) {
        setSnapshotDelta(todayCompletion - prevValue);
      } else {
        setSnapshotDelta(0);
      }
      localStorage.setItem("goals360_daily_snapshot_prev_completion", String(todayCompletion));
    } catch {
      setSnapshotDelta(0);
    }
  }, [todayCompletion, habitsInitialized, isLoading]);

  useEffect(() => {
    const loadLatestBadge = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const lastSeen = localStorage.getItem("goals360_last_badge_seen_at");

      const { data } = await supabase
        .from("user_badges")
        .select("earned_at, badges(name, icon)")
        .eq("user_id", user.id)
        .order("earned_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data?.earned_at && data.badges) {
        const isNew = !lastSeen || new Date(data.earned_at) > new Date(lastSeen);
        if (isNew) {
          setNewBadge({ name: data.badges.name, icon: data.badges.icon || "🏅" });
          setShowBadgeBanner(true);
        }
      }
    };

    loadLatestBadge();
  }, []);

  // Only show welcome screen for truly new users who haven't completed onboarding
  // Check: no habits, AND no profile focus areas selected (meaning they never completed onboarding)
  const hasCompletedOnboarding = profile.focusAreas.length > 0 || localStorage.getItem("lifeflow_onboarded") === "true";
  const isNewUser = habits.length === 0 && !isLoading && habitsInitialized && !hasCompletedOnboarding;
  
  const handleNeedHelpSettingHabits = () => {
    const suggestions = mergedSuggestions.length > 0 ? mergedSuggestions : personaSuggestions;

    localStorage.setItem("goals360_habit_suggestions", JSON.stringify({
      suggestions,
      personaType,
      message: `Based on your ${personaType.replace("-", " ")} profile, here are some personalized habit suggestions:`
    }));
    
    navigate("/add-habit");
  };

  if (isNewUser) {
    return <NewUserWelcomeScreen />;
  }

  if (!habitsInitialized || isLoading) {
    return (
      <MobileLayout className="cosmic-bg">
        <div className="px-4 pt-safe-top pb-2 flex items-center justify-between"
          style={{ background: "linear-gradient(180deg, #2A123D, #0B0F1A)" }}>
          <div className="h-7 w-32 rounded bg-muted/20 animate-pulse" />
          <div className="flex gap-2">
            <div className="w-9 h-9 rounded-full bg-muted/20 animate-pulse" />
            <div className="w-9 h-9 rounded-full bg-muted/20 animate-pulse" />
          </div>
        </div>
        <div className="px-4 pt-6 space-y-4">
          <div className="h-40 rounded-3xl bg-muted/10 animate-pulse" />
          <div className="h-24 rounded-3xl bg-muted/10 animate-pulse" />
          <div className="h-32 rounded-3xl bg-muted/10 animate-pulse" />
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout className="cosmic-bg">
      {/* Header / Hero */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-2 flex items-center justify-between relative z-10"
        style={{ background: "linear-gradient(180deg, #2A123D, #0B0F1A)" }}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-lg font-semibold text-white tracking-tight">
              {getGreeting()} ✨
            </p>
            {todayMood && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: moodColors[todayMood] || "#4CAF8C",
                  boxShadow: `0 0 6px ${moodColors[todayMood] || "#4CAF8C"}66`,
                }}
                title={`Today's mood: ${todayMood}`}
              />
            )}
          </div>
          <span className="text-xs text-muted-foreground truncate hidden min-[380px]:inline">
            · {behaviorInsight}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {!profile.focusModeEnabled && (
            <motion.button
              className="relative w-9 h-9 rounded-full bg-card/50 backdrop-blur-xl flex items-center justify-center border border-border/30"
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNotifications(true)}
            >
              <Bell className="w-4 h-4 text-foreground" />
              {unreadCount > 0 && (
                <motion.div
                  className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] rounded-full bg-destructive text-[9px] text-white flex items-center justify-center px-0.5"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 6 }}
                >
                  {unreadCount}
                </motion.div>
              )}
            </motion.button>
          )}
          <motion.div
            className="w-9 h-9 rounded-full bg-gradient-to-br from-accent to-primary p-0.5"
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowControlCenter(true)}
          >
            <div className="relative w-full h-full rounded-full bg-card flex items-center justify-center text-sm font-semibold text-foreground">
              👤
              {newBadge && (
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-400 text-[8px] text-black flex items-center justify-center">
                  ★
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </motion.header>

      <TrialBanner />

      <MobileContent className="space-y-4 relative z-10">
        {showBadgeBanner && newBadge && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-lg">
                {newBadge.icon}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">New badge unlocked</p>
                <p className="text-xs text-muted-foreground">{newBadge.name}</p>
              </div>
            </div>
            <button
              onClick={() => {
                localStorage.setItem("goals360_last_badge_seen_at", new Date().toISOString());
                setShowBadgeBanner(false);
              }}
              className="text-xs font-semibold text-amber-200"
            >
              Dismiss
            </button>
          </motion.div>
        )}

        {/* Life Ring Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col items-center py-4"
          data-tour="life-ring"
        >
          <div className="relative">
            <div className="absolute inset-0 blur-3xl opacity-40 glow-ring rounded-full" />
            <LifeRing
              habits={habitsProgress}
              fitness={fitnessProgress}
              focus={focusProgress}
              size={180}
            />
          </div>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-sm font-semibold text-foreground mt-3"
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
          className="grid grid-cols-2 gap-2"
        >
          {quickActions.map((action, index) => (
            <motion.button
              key={action.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className={`action-card ${action.gradient} text-left !p-3 !rounded-xl`}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(action.path)}
            >
              <action.icon className="w-5 h-5 text-white mb-1.5" />
              <h3 className="text-sm font-semibold text-white leading-tight">
                {action.title}
              </h3>
              <p className="text-[10px] text-white/70 mt-0.5 leading-snug line-clamp-2">
                {action.description}
              </p>
            </motion.button>
          ))}
        </motion.div>

        {/* Adaptive Suggestions */}
        {mergedSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur p-3"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <h3 className="text-xs font-semibold text-foreground">Adaptive Suggestions</h3>
              </div>
              <button
                onClick={handleNeedHelpSettingHabits}
                className="text-[10px] text-primary font-semibold"
              >
                See all
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {mergedSuggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  onClick={() => {
                    localStorage.setItem(
                      "goals360_habit_suggestions",
                      JSON.stringify({
                        suggestions: mergedSuggestions,
                        personaType,
                        message: "Quick add from adaptive suggestions",
                      })
                    );
                    navigate("/add-habit");
                  }}
                  className="rounded-xl border border-border/50 bg-background/40 p-2 text-left"
                >
                  <div className="text-base">{suggestion.icon}</div>
                  <p className="text-xs font-semibold text-foreground mt-1 truncate">
                    {suggestion.title}
                  </p>
                  <p className="text-[10px] text-muted-foreground capitalize">{suggestion.category}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}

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

        {/* Goal Progress */}
        {primaryGoal && goalMetrics && (
          <GoalReminderCard
            title={primaryGoal.title}
            progressPercent={goalMetrics.progressPercent}
            probability={goalMetrics.probability}
            status={goalMetrics.status as "on_track" | "at_risk"}
            suggestion={goalMetrics.suggestion}
            onAdjust={goalMetrics.status === "at_risk" ? handleAdjustGoal : undefined}
          />
        )}

        {/* Memory Lane — "A month ago today" */}
        <MemoryLaneCard />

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
      <NotificationCenter
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
        onUpdate={setNotifications}
      />
      <UserControlCenter
        isOpen={showControlCenter}
        onClose={() => setShowControlCenter(false)}
        profile={{
          personaOverride: profile.personaOverride,
          themeMode: profile.themeMode,
          accentColor: profile.accentColor,
          aiTone: profile.aiTone,
          focusModeEnabled: profile.focusModeEnabled,
          healthIntegrationEnabled: profile.healthIntegrationEnabled,
          nutritionIntegrationEnabled: profile.nutritionIntegrationEnabled,
        }}
      />
    </MobileLayout>
  );
}
