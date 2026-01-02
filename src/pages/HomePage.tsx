import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { MobileLayout, MobileHeader, MobileContent } from "@/components/ui/mobile-layout";
import { LifeRing, LifeRingLegend } from "@/components/LifeRing";
import { HabitCard } from "@/components/HabitCard";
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

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function getMotivationalMessage() {
  const messages = [
    "Small steps lead to big changes.",
    "Today is full of possibility.",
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

  useEffect(() => {
    localStorage.setItem("lifeflow_habits", JSON.stringify(habits));
  }, [habits]);

  const toggleHabit = (id: string) => {
    setHabits(prev => 
      prev.map(h => h.id === id ? { ...h, completed: !h.completed } : h)
    );
  };

  // Calculate progress for each category
  const calculateProgress = (category: string) => {
    const categoryHabits = habits.filter(h => h.category === category);
    if (categoryHabits.length === 0) return 0;
    const completed = categoryHabits.filter(h => h.completed).length;
    return Math.round((completed / categoryHabits.length) * 100);
  };

  const habitsProgress = calculateProgress("personal") || 60;
  const fitnessProgress = calculateProgress("fitness") || 40;
  const financeProgress = calculateProgress("financial") || 75;
  const focusProgress = calculateProgress("professional") || 50;

  return (
    <MobileLayout>
      <MobileHeader
        title={`${getGreeting()}, ${userName}`}
        subtitle={getMotivationalMessage()}
        rightAction={
          <button className="w-10 h-10 rounded-full bg-card flex items-center justify-center shadow-sm">
            <Bell className="w-5 h-5 text-muted-foreground" />
          </button>
        }
      />

      <MobileContent>
        {/* Life Ring */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center py-6"
        >
          <LifeRing
            habits={habitsProgress}
            fitness={fitnessProgress}
            finance={financeProgress}
            focus={focusProgress}
          />
          <LifeRingLegend />
        </motion.div>

        {/* Today's Habits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-title text-foreground">Today's Habits</h2>
            <span className="text-caption text-muted-foreground">
              {habits.filter(h => h.completed).length}/{habits.length}
            </span>
          </div>

          <div className="space-y-3">
            {habits.map((habit, index) => (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <HabitCard
                  id={habit.id}
                  title={habit.title}
                  icon={habit.icon}
                  category={habit.category}
                  completed={habit.completed}
                  onToggle={toggleHabit}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </MobileContent>

      <FloatingActionButton />
      <BottomNav />
    </MobileLayout>
  );
}