import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Compass, ChefHat, Lightbulb, Sparkles, Clock, Flame, 
  RefreshCw, Heart, Leaf, Brain, Zap, Apple, Footprints,
  Quote
} from "lucide-react";
import { MobileLayout, MobileHeader, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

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
  const [tips, setTips] = useState<Tip[]>([]);
  const [motivation, setMotivation] = useState<Motivation | null>(null);
  const [loadingRecipe, setLoadingRecipe] = useState(true);
  const [loadingTips, setLoadingTips] = useState(true);
  const [loadingMotivation, setLoadingMotivation] = useState(true);
  const [refreshingRecipe, setRefreshingRecipe] = useState(false);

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
    
    const data = await fetchContent('recipe');
    if (data) setRecipe(data);
    
    setLoadingRecipe(false);
    setRefreshingRecipe(false);
  };

  const loadTips = async () => {
    setLoadingTips(true);
    const results: Tip[] = [];
    
    // Fetch 2 tips
    for (let i = 0; i < 2; i++) {
      const data = await fetchContent('tip');
      if (data) results.push(data);
    }
    
    setTips(results);
    setLoadingTips(false);
  };

  const loadMotivation = async () => {
    setLoadingMotivation(true);
    const data = await fetchContent('motivation');
    if (data) setMotivation(data);
    setLoadingMotivation(false);
  };

  useEffect(() => {
    loadRecipe();
    loadTips();
    loadMotivation();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <MobileLayout>
      <MobileHeader 
        title="Discover" 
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
            <span className="text-white/80 text-sm">{getGreeting()}</span>
            <h2 className="text-2xl font-bold text-white mt-1">
              Let's boost your day ✨
            </h2>
            <p className="text-white/70 text-sm mt-2">
              Personalized recipes and tips just for you
            </p>
          </div>
        </motion.div>

        {/* Motivation Quote */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-5 mb-6 border-l-4 border-amber-500"
        >
          {loadingMotivation ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ) : motivation ? (
            <div className="flex gap-3">
              <Quote className="w-6 h-6 text-amber-500 flex-shrink-0 mt-1" />
              <div>
                <p className="text-foreground italic">"{motivation.quote}"</p>
                <p className="text-muted-foreground text-sm mt-2">— {motivation.author}</p>
              </div>
            </div>
          ) : null}
        </motion.div>

        {/* Recipe of the Day */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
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

        {/* Daily Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Daily Wellness Tips</h3>
          </div>

          {loadingTips ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="glass-card rounded-2xl p-4">
                  <Skeleton className="h-5 w-1/2 mb-2" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {tips.map((tip, index) => {
                const IconComponent = categoryIcons[tip.category] || Lightbulb;
                const gradientClass = categoryColors[tip.category] || "from-gray-500 to-gray-600";
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="glass-card rounded-2xl p-4 flex gap-4"
                  >
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradientClass} flex items-center justify-center flex-shrink-0`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-foreground mb-1">{tip.title}</h4>
                      <p className="text-sm text-muted-foreground">{tip.content}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Encouragement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-success/10 to-emerald-500/10 border border-success/20"
        >
          <div className="flex items-center gap-3">
            <Heart className="w-6 h-6 text-success" />
            <p className="text-foreground text-sm">
              Small steps lead to big changes. You're doing great! 💚
            </p>
          </div>
        </motion.div>
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
