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
import { Bell } from "lucide-react";

interface Habit {
  id: string;
  title: string;
  icon: string;
  category: "personal" | "professional" | "fitness" | "financial";
  completed: boolean;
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
  personal: "hsl(217, 91%, 60%)",
  financial: "hsl(48, 96%, 53%)",
  professional: "hsl(263, 70%, 76%)",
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

  // Convert habits for progress card
  const habitProgressData = habits.map((h) => ({
    id: h.id,
    title: h.title,
    icon: h.icon,
    progress: h.completed ? 100 : Math.floor(Math.random() * 60) + 20,
    color: categoryColors[h.category],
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
      {/* Custom Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-3 flex items-start justify-between"
      >
        <div>
          <h1 className="text-[22px] font-semibold text-foreground leading-tight">
            {getGreeting()}, {userName}
          </h1>
          <p className="text-[15px] text-muted-foreground mt-0.5">
            {getMotivationalMessage()}
          </p>
        </div>
        <motion.button
          className="relative w-10 h-10 rounded-full bg-card flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
          whileTap={{ scale: 0.95 }}
        >
          <Bell className="w-5 h-5 text-muted-foreground" />
          {hasNotifications && (
            <motion.div
              className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[hsl(var(--stats-calories))]"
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
        <HabitProgressCard habits={habitProgressData} />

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
