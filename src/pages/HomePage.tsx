import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { LifeRing, LifeRingLegend } from "@/components/LifeRing";
import { HabitProgressCard } from "@/components/HabitProgressCard";
import { FitnessStatsBar } from "@/components/FitnessStatsBar";
import { RemindersCard } from "@/components/RemindersCard";
import { CompletedToday } from "@/components/CompletedToday";
import { BottomNav } from "@/components/BottomNav";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { NewUserWelcomeScreen } from "@/components/NewUserWelcomeScreen";
import { InteractiveTour } from "@/components/InteractiveTour";
import { Bell, Sparkles, Dumbbell, Brain, Briefcase, Target, Heart, Compass } from "lucide-react";
import { useUserProfile } from "@/hooks/useUserProfile";

interface Habit {
  id: string;
  title: string;
  icon: string;
  category: "personal" | "professional" | "fitness" | "financial";
  completed: boolean;
  note?: string;
}

// Generate habits based on user's focus areas and preferences
function generatePersonalizedHabits(
  focusAreas: string[],
  personalHabits: string[],
  professionalHabits: string[]
): Habit[] {
  const habits: Habit[] = [];
  
  // Personal habits based on selection
  if (focusAreas.includes("personal")) {
    if (personalHabits.includes("sleep")) {
      habits.push({ id: "p1", title: "Wind down before bed", icon: "🌙", category: "personal", completed: false });
    }
    if (personalHabits.includes("morning")) {
      habits.push({ id: "p2", title: "Morning routine", icon: "☀️", category: "personal", completed: false });
    }
    if (personalHabits.includes("stress")) {
      habits.push({ id: "p3", title: "10 min meditation", icon: "🧘", category: "personal", completed: false });
    }
    if (personalHabits.includes("screentime")) {
      habits.push({ id: "p4", title: "No screens after 9pm", icon: "📵", category: "personal", completed: false });
    }
    // Default personal habit if none selected
    if (habits.filter(h => h.category === "personal").length === 0) {
      habits.push({ id: "p0", title: "Daily reflection", icon: "📝", category: "personal", completed: false });
    }
  }
  
  // Fitness habits
  if (focusAreas.includes("fitness")) {
    habits.push({ id: "f1", title: "30 min movement", icon: "🏃", category: "fitness", completed: false });
    habits.push({ id: "f2", title: "Drink 8 glasses water", icon: "💧", category: "fitness", completed: false });
  }
  
  // Professional habits based on selection
  if (focusAreas.includes("professional")) {
    if (professionalHabits.includes("focus")) {
      habits.push({ id: "w1", title: "Deep work session", icon: "🎯", category: "professional", completed: false });
    }
    if (professionalHabits.includes("schedule")) {
      habits.push({ id: "w2", title: "Plan tomorrow", icon: "📋", category: "professional", completed: false });
    }
    if (professionalHabits.includes("goals")) {
      habits.push({ id: "w3", title: "Review weekly goals", icon: "📈", category: "professional", completed: false });
    }
    if (professionalHabits.includes("skills")) {
      habits.push({ id: "w4", title: "Learn something new", icon: "📚", category: "professional", completed: false });
    }
    // Default professional habit if none selected
    if (habits.filter(h => h.category === "professional").length === 0) {
      habits.push({ id: "w0", title: "Complete top priority", icon: "✅", category: "professional", completed: false });
    }
  }
  
  // If no focus areas selected, return default habits
  if (habits.length === 0) {
    return [
      { id: "1", title: "Morning meditation", icon: "🧘", category: "personal", completed: false },
      { id: "2", title: "30 min walk", icon: "🚶", category: "fitness", completed: false },
      { id: "3", title: "Review goals", icon: "📋", category: "professional", completed: false },
    ];
  }
  
  return habits;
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

function getMotivationalMessage(experience: string | null) {
  // Personalize based on experience level
  if (experience === "fresh") {
    const messages = [
      "Every expert was once a beginner.",
      "Your journey starts with a single step.",
      "New habits, new possibilities.",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }
  
  if (experience === "rebuilding") {
    const messages = [
      "Welcome back. You've got this.",
      "Every day is a fresh start.",
      "Consistency over perfection.",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }
  
  const messages = [
    "Today is full of possibility.",
    "Small steps lead to big changes.",
    "You're building something beautiful.",
    "Progress, not perfection.",
    "Show up for yourself today.",
  ];
  return messages[Math.floor(Math.random() * messages.length)];
}

// Detect persona from profile data
type PersonaType = "balanced" | "fitness-focused" | "professional-driven" | "wellness-seeker" | "holistic-achiever" | "getting-started";

function detectPersonaFromProfile(profile: {
  focusAreas: string[];
  experience: string | null;
}): PersonaType {
  const { focusAreas, experience } = profile;
  
  // Holistic achiever - all three areas selected
  if (focusAreas.length === 3) {
    return "holistic-achiever";
  }
  
  // Single focus area personas
  if (focusAreas.length === 1) {
    if (focusAreas.includes("fitness")) {
      return "fitness-focused";
    }
    if (focusAreas.includes("professional")) {
      return "professional-driven";
    }
    if (focusAreas.includes("personal")) {
      return "wellness-seeker";
    }
  }
  
  // Two focus areas - balanced approach
  if (focusAreas.length === 2) {
    return "balanced";
  }
  
  // Starting fresh - new user
  if (experience === "fresh" || experience === null) {
    return "getting-started";
  }
  
  return "balanced";
}

// Generate persona-based habit suggestions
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
      if (professionalHabits.includes("goals")) {
        suggestions.push({ id: "w3", title: "Review weekly goals", icon: "📈", category: "professional", completed: false });
      }
      if (professionalHabits.includes("skills")) {
        suggestions.push({ id: "w4", title: "Learn something new", icon: "📚", category: "professional", completed: false });
      }
      if (suggestions.length === 0) {
        suggestions.push({ id: "w0", title: "Complete top priority", icon: "✅", category: "professional", completed: false });
      }
      break;
      
    case "wellness-seeker":
      if (personalHabits.includes("sleep")) {
        suggestions.push({ id: "p1", title: "Wind down before bed", icon: "🌙", category: "personal", completed: false });
      }
      if (personalHabits.includes("morning")) {
        suggestions.push({ id: "p2", title: "Morning routine", icon: "☀️", category: "personal", completed: false });
      }
      if (personalHabits.includes("stress")) {
        suggestions.push({ id: "p3", title: "10 min meditation", icon: "🧘", category: "personal", completed: false });
      }
      if (personalHabits.includes("screentime")) {
        suggestions.push({ id: "p4", title: "No screens after 9pm", icon: "📵", category: "personal", completed: false });
      }
      if (suggestions.length === 0) {
        suggestions.push({ id: "p0", title: "Daily reflection", icon: "📝", category: "personal", completed: false });
      }
      break;
      
    case "holistic-achiever":
      // Mix of all areas
      if (focusAreas.includes("personal") && personalHabits.includes("morning")) {
        suggestions.push({ id: "p2", title: "Morning routine", icon: "☀️", category: "personal", completed: false });
      }
      if (focusAreas.includes("fitness")) {
        suggestions.push({ id: "f1", title: "30 min movement", icon: "🏃", category: "fitness", completed: false });
      }
      if (focusAreas.includes("professional") && professionalHabits.includes("focus")) {
        suggestions.push({ id: "w1", title: "Deep work session", icon: "🎯", category: "professional", completed: false });
      }
      break;
      
    case "getting-started":
      // Simple, beginner-friendly habits
      suggestions.push(
        { id: "1", title: "5 min morning meditation", icon: "🧘", category: "personal", completed: false },
        { id: "2", title: "10 min walk", icon: "🚶", category: "fitness", completed: false },
        { id: "3", title: "Write one thing you're grateful for", icon: "📝", category: "personal", completed: false }
      );
      break;
      
    case "balanced":
    default:
      // Balanced mix based on selections
      if (focusAreas.includes("personal") && personalHabits.includes("morning")) {
        suggestions.push({ id: "p2", title: "Morning routine", icon: "☀️", category: "personal", completed: false });
      }
      if (focusAreas.includes("fitness")) {
        suggestions.push({ id: "f1", title: "30 min movement", icon: "🏃", category: "fitness", completed: false });
      }
      if (focusAreas.includes("professional") && professionalHabits.includes("schedule")) {
        suggestions.push({ id: "w2", title: "Plan tomorrow", icon: "📋", category: "professional", completed: false });
      }
      break;
  }
  
  // If no suggestions, add defaults
  if (suggestions.length === 0) {
    suggestions.push(
      { id: "1", title: "Morning meditation", icon: "🧘", category: "personal", completed: false },
      { id: "2", title: "30 min walk", icon: "🚶", category: "fitness", completed: false },
      { id: "3", title: "Review goals", icon: "📋", category: "professional", completed: false }
    );
  }
  
  return suggestions;
}

export default function HomePage() {
  const navigate = useNavigate();
  const { profile, isLoading, hasFitness, hasPersonal, hasProfessional } = useUserProfile();
  
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitsInitialized, setHabitsInitialized] = useState(false);

  const [userName] = useState(() => {
    return localStorage.getItem("lifeflow_username") || "there";
  });

  const [hasNotifications] = useState(true);
  const [isTourOpen, setIsTourOpen] = useState(false);

  // Check if tour should be triggered from URL or localStorage
  useEffect(() => {
    const shouldStartTour = localStorage.getItem("lifeflow_start_tour");
    if (shouldStartTour === "true") {
      setIsTourOpen(true);
      localStorage.removeItem("lifeflow_start_tour");
    }
  }, []);

  // Initialize habits based on profile
  // For new users (no saved habits), don't auto-generate habits - let them set their first one
  useEffect(() => {
    if (!isLoading && !habitsInitialized) {
      const saved = localStorage.getItem("lifeflow_habits");
      if (saved) {
        const parsedHabits = JSON.parse(saved);
        if (parsedHabits.length > 0) {
          setHabits(parsedHabits);
        } else {
          // User has empty habits array - they're new, don't generate
          setHabits([]);
        }
      } else {
        // No saved habits - user is new, don't auto-generate
        // They'll see the welcome screen and set their first habit
        setHabits([]);
      }
      setHabitsInitialized(true);
    }
  }, [isLoading, habitsInitialized, profile]);

  useEffect(() => {
    // Only save habits if they exist and were explicitly set (not empty array for new users)
    if (habitsInitialized && habits.length > 0) {
      localStorage.setItem("lifeflow_habits", JSON.stringify(habits));
    }
  }, [habits, habitsInitialized]);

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

  const habitsProgress = calculateProgress("personal") || (hasPersonal ? 0 : 60);
  const fitnessProgress = calculateProgress("fitness") || (hasFitness ? 0 : 40);
  const focusProgress = calculateProgress("professional") || (hasProfessional ? 0 : 50);

  // Convert habits for progress card
  const habitProgressData = habits.map((h) => ({
    id: h.id,
    title: h.title,
    icon: h.icon,
    progress: h.completed ? 100 : 0,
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

  // Get active focus areas for display
  const activeFocusAreas = profile.focusAreas.filter(Boolean);
  
  // Check if user is new (just onboarded, no habits saved yet)
  const isNewUser = habits.length === 0 && !isLoading && habitsInitialized;
  
  // Handle "Need Help Setting Habits?" button
  const handleNeedHelpSettingHabits = () => {
    // Detect persona and generate suggestions
    const personaType = detectPersonaFromProfile(profile);
    const suggestions = getPersonaBasedHabitSuggestions(
      personaType,
      profile.focusAreas,
      profile.personalHabits || [],
      profile.professionalHabits || []
    );
    
    // Store suggestions temporarily for AddHabitPage to use
    localStorage.setItem("lifeflow_habit_suggestions", JSON.stringify({
      suggestions,
      personaType,
      message: `Based on your ${personaType.replace("-", " ")} profile, here are some personalized habit suggestions:`
    }));
    
    navigate("/add-habit");
  };

  // Show new user welcome screen if user has no habits
  if (isNewUser) {
    return <NewUserWelcomeScreen />;
  }

  // Don't render until habits are initialized
  if (!habitsInitialized || isLoading) {
    return null;
  }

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
            {getMotivationalMessage(profile.experience)}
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
        {/* Focus Areas Chips */}
        {activeFocusAreas.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="flex gap-2 flex-wrap"
          >
            {hasFitness && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-fitness/10 text-fitness text-sm font-medium">
                <Dumbbell className="w-3.5 h-3.5" />
                <span>Fitness</span>
              </div>
            )}
            {hasPersonal && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-habits/10 text-habits text-sm font-medium">
                <Brain className="w-3.5 h-3.5" />
                <span>Personal</span>
              </div>
            )}
            {hasProfessional && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-finance/10 text-finance text-sm font-medium">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Professional</span>
              </div>
            )}
          </motion.div>
        )}

        {/* Life Ring */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col items-center py-4"
          data-tour="life-ring"
        >
          <LifeRing
            habits={habitsProgress}
            fitness={fitnessProgress}
            focus={focusProgress}
          />
          <LifeRingLegend />
        </motion.div>

        {/* Fitness Stats Bar - only show if fitness is a focus area */}
        {hasFitness && (
          <div data-tour="fitness">
            <FitnessStatsBar />
          </div>
        )}

        {/* Today's Habits */}
        <div data-tour="habits">
          <HabitProgressCard 
            habits={habitProgressData} 
            onToggleComplete={handleToggleComplete}
            onNeedHelp={handleNeedHelpSettingHabits}
          />
        </div>

        {/* Reminders */}
        <RemindersCard />

        {/* Completed Today */}
        <CompletedToday items={completedItems} />

        {/* Bottom spacing for nav */}
        <div className="h-24" />
      </MobileContent>

      <FloatingActionButton />
      <BottomNav />
      <InteractiveTour isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} />
    </MobileLayout>
  );
}
