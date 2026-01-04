import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { LifeRing, LifeRingLegend } from "@/components/LifeRing";
import { HabitProgressCard } from "@/components/HabitProgressCard";
import { FitnessStatsBar } from "@/components/FitnessStatsBar";
import { RemindersCard } from "@/components/RemindersCard";
import { CompletedToday } from "@/components/CompletedToday";
import { BottomNav } from "@/components/BottomNav";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { Bell, Sparkles } from "lucide-react";

interface Habit {
  id: string;
  title: string;
  icon: string;
  category: "personal" | "professional" | "fitness" | "financial";
  completed: boolean;
  note?: string;
}

const defaultHabits: Habit[] = [
  { id: "1", title: "Morning meditation", icon: "🧘", category: "personal", completed: false },
  { id: "2", title: "Review weekly goals", icon: "📋", category: "professional", completed: false },
  { id: "3", title: "30 min walk", icon: "🚶", category: "fitness", completed: false },
  { id: "4", title: "Check budget", icon: "💰", category: "financial", completed: false },
  { id: "5", title: "Read for 20 min", icon: "📚", category: "personal", completed: false },
];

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

function getMotivationalMessage() {
  const messages = [
    "Today is full of possibility.",
    "Small steps lead to big changes.",
    "You're building something beautiful.",
    "Progress, not perfection.",
    "Show up for yourself today.",
  ];
  return messages[Math.floor(Math.random() * messages.length)];
}

export default function HomePage() {
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem("lifeflow_habits");
    return saved ? JSON.parse(saved) : defaultHabits;
  });

  const [userName] = useState(() => {
    return localStorage.getItem("lifeflow_username") || "there";
  });

  const [hasNotifications] = useState(true);

  useEffect(() => {
    localStorage.setItem("lifeflow_habits", JSON.stringify(habits));
  }, [habits]);

  const handleToggleComplete = (id: string) => {
    setHabits(prev => prev.map(h => 
      h.id === id ? { ...h, completed: !h.completed } : h
    ));
  };

  // Calculate progress for each category
  const calculateProgress = (category: string) => {
    const categoryHabits = habits.filter((h) => h.category === category);
    if (categoryHabits.length === 0) return 0;
    const completed = categoryHabits.filter((h) => h.completed).length;
    return Math.round((completed / categoryHabits.length) * 100);
  };

  const habitsProgress = calculateProgress("personal") || 60;
  const fitnessProgress = calculateProgress("fitness") || 40;
  const financeProgress = calculateProgress("financial") || 75;
  const focusProgress = calculateProgress("professional") || 50;

  // Convert habits for progress card (only incomplete ones shown in main list)
  const habitProgressData = habits.map((h) => ({
    id: h.id,
    title: h.title,
    icon: h.icon,
    progress: h.completed ? 100 : Math.floor(Math.random() * 60) + 20,
    color: categoryColors[h.category],
    completed: h.completed,
  }));

  // Completed items
  const completedItems = habits
    .filter((h) => h.completed)
    .map((h) => ({
      id: h.id,
      title: h.title,
      icon: h.icon,
      time: "Earlier today",
    }));

  return (
    <MobileLayout>
      {/* Custom Header with gradient accent */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-3 flex items-start justify-between relative"
      >
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-primary/20 to-transparent blur-3xl pointer-events-none" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-primary" />
            <h1 className="text-[22px] font-bold text-foreground leading-tight">
              {getGreeting()}, {userName}
            </h1>
          </div>
          <p className="text-[15px] text-muted-foreground mt-0.5">
            {getMotivationalMessage()}
          </p>
        </div>
        <motion.button
          className="relative w-11 h-11 rounded-full bg-gradient-to-br from-card to-muted flex items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.2)] border border-border/50"
          whileTap={{ scale: 0.95 }}
        >
          <Bell className="w-5 h-5 text-foreground" />
          {hasNotifications && (
            <motion.div
              className="absolute top-2 right-2 w-3 h-3 rounded-full bg-gradient-to-r from-[hsl(var(--warning))] to-[hsl(var(--destructive))]"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 6 }}
            />
          )}
        </motion.button>
      </motion.header>

      <MobileContent className="space-y-5">
        {/* Life Ring */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col items-center py-4"
        >
          <LifeRing
            habits={habitsProgress}
            fitness={fitnessProgress}
            finance={financeProgress}
            focus={focusProgress}
          />
          <LifeRingLegend />
        </motion.div>

        {/* Fitness Stats Bar */}
        <FitnessStatsBar />

        {/* Today's Habits */}
        <HabitProgressCard 
          habits={habitProgressData} 
          onToggleComplete={handleToggleComplete}
        />

        {/* Reminders */}
        <RemindersCard />

        {/* Completed Today */}
        <CompletedToday items={completedItems} />

        {/* Bottom spacing for nav */}
        <div className="h-24" />
      </MobileContent>

      <FloatingActionButton />
      <BottomNav />
    </MobileLayout>
  );
}
