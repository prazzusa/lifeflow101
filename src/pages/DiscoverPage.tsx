import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Compass, ChefHat, Lightbulb, Sparkles, Clock, Flame, 
  RefreshCw, Heart, Leaf, Brain, Zap, Apple, Footprints,
  Quote, Target, TrendingUp, Calendar, BookOpen, CheckCircle2,
  Rocket, Moon, Sun, Coffee, Dumbbell, Droplets, Wind,
  Timer, Utensils, BedDouble, Smile, Shield, Battery, AlertCircle
} from "lucide-react";
import { MobileLayout, MobileHeader, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { useUserProfile } from "@/hooks/useUserProfile";

interface Recipe {
  title: string;
  description: string;
  prepTime: string;
  calories: string;
  ingredients: string[];
  steps: string[];
}

interface Tip {
  title: string;
  content: string;
  category: string;
}

interface Motivation {
  quote: string;
  author: string;
}

interface PreloadedTip {
  id: string;
  title: string;
  content: string;
  category: string;
  icon: typeof Leaf;
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'any';
}

interface DayTip {
  day: string;
  tip: string;
  icon: typeof Calendar;
}

interface PlanningItem {
  title: string;
  content: string;
  icon: typeof Target;
  color: string;
}

// Preloaded wellness tips organized by category and time
const preloadedTips: PreloadedTip[] = [
  // Morning tips
  { id: 'm1', title: 'Morning Hydration', content: 'Start your day with a glass of water before coffee. It kickstarts metabolism and rehydrates your body.', category: 'nutrition', icon: Droplets, timeOfDay: 'morning' },
  { id: 'm2', title: 'Sunrise Stretch', content: 'Take 5 minutes to stretch when you wake up. It improves blood flow and reduces morning stiffness.', category: 'movement', icon: Sun, timeOfDay: 'morning' },
  { id: 'm3', title: 'Mindful Morning', content: 'Before checking your phone, take 3 deep breaths. Set a positive intention for the day ahead.', category: 'mindfulness', icon: Brain, timeOfDay: 'morning' },
  { id: 'm4', title: 'Protein Power', content: 'Include protein in breakfast to stay fuller longer and maintain stable energy levels.', category: 'nutrition', icon: Utensils, timeOfDay: 'morning' },
  
  // Afternoon tips
  { id: 'a1', title: 'Movement Break', content: 'Take a 5-minute walk after lunch. It aids digestion and boosts afternoon productivity.', category: 'movement', icon: Footprints, timeOfDay: 'afternoon' },
  { id: 'a2', title: 'Energy Reset', content: 'Feeling the afternoon slump? Try 10 jumping jacks or a short walk outside.', category: 'energy', icon: Zap, timeOfDay: 'afternoon' },
  { id: 'a3', title: 'Hydration Check', content: 'Aim to drink half your daily water intake by mid-afternoon. Set a reminder if needed.', category: 'nutrition', icon: Droplets, timeOfDay: 'afternoon' },
  { id: 'a4', title: 'Focus Reset', content: 'Use the Pomodoro technique: 25 minutes focused work, 5 minutes break. Repeat.', category: 'productivity', icon: Timer, timeOfDay: 'afternoon' },
  
  // Evening tips
  { id: 'e1', title: 'Wind Down Ritual', content: 'Start dimming lights 2 hours before bed. It signals your body to produce melatonin.', category: 'mindfulness', icon: Moon, timeOfDay: 'evening' },
  { id: 'e2', title: 'Evening Reflection', content: 'Write down 3 things you\'re grateful for today. It improves sleep and mental wellbeing.', category: 'mindfulness', icon: BookOpen, timeOfDay: 'evening' },
  { id: 'e3', title: 'Light Dinner', content: 'Finish eating 3 hours before bed. A lighter dinner helps your body rest better.', category: 'nutrition', icon: Utensils, timeOfDay: 'evening' },
  { id: 'e4', title: 'Screen Curfew', content: 'Try putting away devices 1 hour before bed. Read a book or journal instead.', category: 'productivity', icon: BedDouble, timeOfDay: 'evening' },
  
  // Anytime tips
  { id: 't1', title: 'Breath Reset', content: 'Feeling stressed? Try box breathing: inhale 4s, hold 4s, exhale 4s, hold 4s. Repeat 4 times.', category: 'mindfulness', icon: Wind, timeOfDay: 'any' },
  { id: 't2', title: 'Posture Check', content: 'Roll your shoulders back and sit tall. Good posture reduces tension and increases energy.', category: 'movement', icon: Shield, timeOfDay: 'any' },
  { id: 't3', title: 'Healthy Snacking', content: 'Keep nuts, fruits, or veggies within reach. Convenient healthy options beat junk food cravings.', category: 'nutrition', icon: Apple, timeOfDay: 'any' },
  { id: 't4', title: 'Micro Movement', content: 'Every hour, do 10 squats or calf raises. Small movements add up throughout the day.', category: 'movement', icon: Dumbbell, timeOfDay: 'any' },
  { id: 't5', title: 'Smile Power', content: 'Smiling, even when you don\'t feel like it, can trick your brain into feeling happier.', category: 'energy', icon: Smile, timeOfDay: 'any' },
  { id: 't6', title: 'Nature Break', content: 'Step outside for even 5 minutes. Natural light and fresh air boost mood and focus.', category: 'energy', icon: Leaf, timeOfDay: 'any' },
];

// Day-specific planning tips
const weeklyPlanningTips: DayTip[] = [
  { day: 'Monday', tip: 'Set your top 3 priorities for the week. Focus beats busyness every time.', icon: Target },
  { day: 'Tuesday', tip: 'Review yesterday\'s wins. Build momentum by acknowledging your progress.', icon: TrendingUp },
  { day: 'Wednesday', tip: 'Mid-week check-in: Are you on track? Adjust your approach if needed.', icon: CheckCircle2 },
  { day: 'Thursday', tip: 'Plan something to look forward to this weekend. Anticipation boosts happiness.', icon: Calendar },
  { day: 'Friday', tip: 'Reflect on your week. What worked? What will you do differently next week?', icon: BookOpen },
  { day: 'Saturday', tip: 'Rest is productive. Give yourself permission to recharge without guilt.', icon: Battery },
  { day: 'Sunday', tip: 'Prepare for success. Light meal prep and setting out clothes saves Monday stress.', icon: Coffee },
];

// Motivational quotes
const motivationalQuotes: Motivation[] = [
  { quote: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
  { quote: 'Success is not final, failure is not fatal: it is the courage to continue that counts.', author: 'Winston Churchill' },
  { quote: 'Believe you can and you\'re halfway there.', author: 'Theodore Roosevelt' },
  { quote: 'The future belongs to those who believe in the beauty of their dreams.', author: 'Eleanor Roosevelt' },
  { quote: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius' },
  { quote: 'Happiness is not something ready-made. It comes from your own actions.', author: 'Dalai Lama' },
  { quote: 'The only impossible journey is the one you never begin.', author: 'Tony Robbins' },
  { quote: 'What you get by achieving your goals is not as important as what you become.', author: 'Zig Ziglar' },
  { quote: 'Your limitation—it\'s only your imagination.', author: 'Unknown' },
  { quote: 'Dream it. Wish it. Do it.', author: 'Unknown' },
];

// Planning & productivity content
const planningContent: PlanningItem[] = [
  { title: 'Time Blocking', content: 'Assign specific time slots for tasks. Protect your focus time like an important meeting.', icon: Calendar, color: 'from-blue-500 to-indigo-600' },
  { title: '2-Minute Rule', content: 'If a task takes less than 2 minutes, do it now. Don\'t let small tasks pile up.', icon: Timer, color: 'from-green-500 to-emerald-600' },
  { title: 'Energy Mapping', content: 'Schedule demanding tasks during your peak energy hours. Save routine tasks for low-energy times.', icon: Battery, color: 'from-amber-500 to-orange-600' },
  { title: 'Weekly Review', content: 'Spend 30 minutes each week reviewing progress and planning ahead. It\'s a game-changer.', icon: BookOpen, color: 'from-purple-500 to-violet-600' },
];

const categoryIcons: Record<string, typeof Leaf> = {
  mindfulness: Brain,
  energy: Zap,
  productivity: Lightbulb,
  nutrition: Apple,
  movement: Footprints,
};

const categoryColors: Record<string, string> = {
  mindfulness: "from-purple-500 to-violet-600",
  energy: "from-amber-500 to-orange-600",
  productivity: "from-blue-500 to-indigo-600",
  nutrition: "from-green-500 to-emerald-600",
  movement: "from-pink-500 to-rose-600",
};

export default function DiscoverPage() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [aiTips, setAiTips] = useState<Tip[]>([]);
  const [aiMotivation, setAiMotivation] = useState<Motivation | null>(null);
  const [loadingRecipe, setLoadingRecipe] = useState(true);
  const [loadingTips, setLoadingTips] = useState(false);
  const [refreshingRecipe, setRefreshingRecipe] = useState(false);
  const [recipeError, setRecipeError] = useState(false);
  const [displayedTips, setDisplayedTips] = useState<PreloadedTip[]>([]);
  const { profile } = useUserProfile();

  // Get current time of day
  const getTimeOfDay = (): 'morning' | 'afternoon' | 'evening' => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  };

  // Get today's planning tip
  const currentDayTip = useMemo(() => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = days[new Date().getDay()];
    return weeklyPlanningTips.find(t => t.day === today) || weeklyPlanningTips[0];
  }, []);

  // Get a random motivation quote (changes daily based on date)
  const dailyMotivation = useMemo(() => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    return motivationalQuotes[dayOfYear % motivationalQuotes.length];
  }, []);

  // Dynamically select tips based on time of day
  const selectDynamicTips = () => {
    const timeOfDay = getTimeOfDay();
    const relevantTips = preloadedTips.filter(
      tip => tip.timeOfDay === timeOfDay || tip.timeOfDay === 'any'
    );
    
    // Shuffle and pick 3 tips
    const shuffled = [...relevantTips].sort(() => Math.random() - 0.5);
    setDisplayedTips(shuffled.slice(0, 3));
  };

  const fetchContent = async (type: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-discover-content', {
        body: { type }
      });
      
      if (error) throw error;
      if (!data.success) throw new Error(data.error);
      
      return data.data;
    } catch (error) {
      console.error(`Error fetching ${type}:`, error);
      return null;
    }
  };

  const loadRecipe = async (isRefresh = false) => {
    if (isRefresh) setRefreshingRecipe(true);
    else setLoadingRecipe(true);
    setRecipeError(false);
    
    const data = await fetchContent('recipe');
    if (data) {
      setRecipe(data);
    } else {
      setRecipeError(true);
    }
    
    setLoadingRecipe(false);
    setRefreshingRecipe(false);
  };

  const refreshTips = () => {
    selectDynamicTips();
  };

  useEffect(() => {
    loadRecipe();
    selectDynamicTips();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const getTimeIcon = () => {
    const hour = new Date().getHours();
    if (hour < 12) return Sun;
    if (hour < 17) return Coffee;
    return Moon;
  };

  const TimeIcon = getTimeIcon();

  return (
    <MobileLayout>
      <MobileHeader 
        title="Glow" 
        subtitle="Fresh ideas for your day"
        rightAction={
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
            <Compass className="w-5 h-5 text-white" />
          </div>
        }
      />

      <MobileContent className="pb-28">
        {/* Greeting Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl p-6 mb-6"
          style={{
            background: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(280, 80%, 50%) 100%)",
          }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-1">
              <TimeIcon className="w-4 h-4 text-white/80" />
              <span className="text-white/80 text-sm">{getGreeting()}</span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-1">
              Let's boost your day ✨
            </h2>
            <p className="text-white/70 text-sm mt-2">
              Personalized tips and recipes just for you
            </p>
          </div>
        </motion.div>

        {/* Weekly Planning Tip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-5 mb-6 border-l-4 border-primary"
        >
          <div className="flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
              <currentDayTip.icon className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-semibold text-primary">{currentDayTip.day}</span>
                <span className="text-xs text-muted-foreground">Planning Tip</span>
              </div>
              <p className="text-foreground text-sm leading-relaxed">{currentDayTip.tip}</p>
            </div>
          </div>
        </motion.div>

        {/* Motivation Quote */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card rounded-2xl p-5 mb-6 border-l-4 border-amber-500"
        >
          <div className="flex gap-3">
            <Quote className="w-6 h-6 text-amber-500 flex-shrink-0 mt-1" />
            <div>
              <p className="text-foreground italic">"{aiMotivation?.quote || dailyMotivation.quote}"</p>
              <p className="text-muted-foreground text-sm mt-2">— {aiMotivation?.author || dailyMotivation.author}</p>
            </div>
          </div>
        </motion.div>

        {/* Dynamic Wellness Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Tips for {getTimeOfDay()}</h3>
              </div>
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={refreshTips}
              className="p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-muted-foreground" />
            </motion.button>
          </div>

          <div className="space-y-3">
            {displayedTips.map((tip, index) => {
              const IconComponent = tip.icon;
              const gradientClass = categoryColors[tip.category] || "from-gray-500 to-gray-600";
              
              return (
                <motion.div
                  key={tip.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + index * 0.1 }}
                  className="glass-card rounded-2xl p-4 flex gap-4"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradientClass} flex items-center justify-center flex-shrink-0`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground">{tip.title}</h4>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">
                        {tip.category}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{tip.content}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Planning & Productivity Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Planning & Productivity</h3>
          </div>

          <div className="space-y-3">
            {planningContent.slice(0, 2).map((item, index) => {
              const IconComponent = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + index * 0.1 }}
                  className="glass-card rounded-2xl p-4 flex gap-4"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center flex-shrink-0`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-foreground mb-1.5">{item.title}</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.content}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Recipe of the Day */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                <ChefHat className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Recipe for You</h3>
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => loadRecipe(true)}
              disabled={refreshingRecipe}
              className="p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 text-muted-foreground ${refreshingRecipe ? 'animate-spin' : ''}`} />
            </motion.button>
          </div>

          <AnimatePresence mode="wait">
            {loadingRecipe ? (
              <motion.div
                key="loading"
                className="glass-card rounded-2xl p-5 space-y-4"
              >
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <div className="flex gap-4">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-20" />
                </div>
                <Skeleton className="h-20 w-full" />
              </motion.div>
            ) : recipeError ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center"
              >
                <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                  <AlertCircle className="w-7 h-7 text-destructive" />
                </div>
                <h4 className="text-foreground font-semibold mb-2">Couldn't load recipe</h4>
                <p className="text-muted-foreground text-sm mb-4">
                  Something went wrong. Please try again.
                </p>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => loadRecipe(true)}
                  disabled={refreshingRecipe}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshingRecipe ? 'animate-spin' : ''}`} />
                  {refreshingRecipe ? 'Retrying...' : 'Try Again'}
                </motion.button>
              </motion.div>
            ) : recipe ? (
              <motion.div
                key="recipe"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card rounded-2xl overflow-hidden"
              >
                <div className="p-5">
                  <h4 className="text-xl font-bold text-foreground mb-2">{recipe.title}</h4>
                  <p className="text-muted-foreground text-sm mb-4">{recipe.description}</p>
                  
                  <div className="flex gap-4 mb-4">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/50">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-foreground">{recipe.prepTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/50">
                      <Flame className="w-4 h-4 text-orange-500" />
                      <span className="text-sm text-foreground">{recipe.calories}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm font-medium text-foreground mb-2">Ingredients</p>
                    <div className="flex flex-wrap gap-2">
                      {recipe.ingredients.map((ing, i) => (
                        <span key={i} className="px-3 py-1 rounded-full bg-success/10 text-success text-sm">
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Quick Steps</p>
                    <div className="space-y-2">
                      {recipe.steps.map((step, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-sm flex items-center justify-center flex-shrink-0">
                            {i + 1}
                          </span>
                          <p className="text-sm text-muted-foreground">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center">
              <Rocket className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Quick Actions</h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Target, label: "Set Weekly Goal", color: "from-blue-500 to-indigo-600" },
              { icon: BookOpen, label: "Review Progress", color: "from-green-500 to-emerald-600" },
              { icon: Calendar, label: "Plan Tomorrow", color: "from-purple-500 to-violet-600" },
              { icon: CheckCircle2, label: "Reflect Today", color: "from-amber-500 to-orange-600" }
            ].map((action, index) => {
              const IconComponent = action.icon;
              return (
                <motion.button
                  key={action.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.55 + index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="glass-card rounded-2xl p-4 flex flex-col items-center gap-2 border border-border/50 hover:border-primary/50 transition-all"
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center`}>
                    <IconComponent className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs font-medium text-foreground text-center">{action.label}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Encouragement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
          className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-success/10 to-emerald-500/10 border border-success/20"
        >
          <div className="flex items-start gap-3">
            <Heart className="w-6 h-6 text-success flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-foreground text-sm font-medium mb-1">
                You're on the right track! 💚
              </p>
              <p className="text-muted-foreground text-xs">
                {profile?.experience === "fresh" 
                  ? "Every expert was once a beginner. Keep showing up!"
                  : profile?.experience === "rebuilding"
                  ? "Welcome back! Every day is a fresh start. You've got this!"
                  : "Small steps lead to big changes. Consistency over perfection!"}
              </p>
            </div>
          </div>
        </motion.div>
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
