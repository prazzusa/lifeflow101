import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ArrowLeft, Utensils, Search, Flame, Check, Coffee, Sun, Moon, Cookie } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

const mealTypes = [
  { id: "breakfast", label: "Breakfast", icon: Coffee, gradient: "from-warning to-warning/80" },
  { id: "lunch", label: "Lunch", icon: Sun, gradient: "from-success to-secondary" },
  { id: "dinner", label: "Dinner", icon: Moon, gradient: "from-accent to-primary" },
  { id: "snack", label: "Snack", icon: Cookie, gradient: "from-primary to-secondary" },
];

const quickFoods = [
  { name: "Oatmeal", calories: 150, emoji: "🥣" },
  { name: "Grilled Chicken", calories: 250, emoji: "🍗" },
  { name: "Salad", calories: 120, emoji: "🥗" },
  { name: "Banana", calories: 90, emoji: "🍌" },
  { name: "Yogurt", calories: 100, emoji: "🥛" },
  { name: "Sandwich", calories: 350, emoji: "🥪" },
  { name: "Rice Bowl", calories: 400, emoji: "🍚" },
  { name: "Smoothie", calories: 180, emoji: "🥤" },
];

export default function LogFoodPage() {
  const navigate = useNavigate();
  const [selectedMeal, setSelectedMeal] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFoods, setSelectedFoods] = useState<typeof quickFoods>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const totalCalories = selectedFoods.reduce((sum, food) => sum + food.calories, 0);

  const handleAddFood = (food: typeof quickFoods[0]) => {
    setSelectedFoods(prev => [...prev, food]);
  };

  const handleRemoveFood = (index: number) => {
    setSelectedFoods(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!selectedMeal || selectedFoods.length === 0 || isSaving) return;
    setIsSaving(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        await supabase.from('food_logs').insert({
          user_id: user.id,
          meal_type: selectedMeal,
          foods: selectedFoods,
          total_calories: totalCalories,
          log_date: format(new Date(), 'yyyy-MM-dd'),
        });
      }
      
      setShowSuccess(true);
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.error('Error saving food log:', error);
      setIsSaving(false);
    }
  };

  const filteredFoods = quickFoods.filter(food => 
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MobileLayout>
      {/* Dark Header */}
      <div className="px-6 pt-4 pb-4 flex items-center gap-4 relative bg-gradient-to-b from-card to-background">
        <motion.button
          onClick={() => navigate(-1)}
          whileTap={{ scale: 0.95 }}
          className="w-11 h-11 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center z-10"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </motion.button>
        <h1 className="text-xl font-bold text-foreground z-10">
          Log Food
        </h1>
      </div>

      <MobileContent className="space-y-6">
        {/* Meal Type Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <label className="text-sm font-semibold text-foreground mb-3 block">Select Meal</label>
          <div className="grid grid-cols-2 gap-3">
            {mealTypes.map((meal, index) => {
              const Icon = meal.icon;
              return (
                <motion.button
                  key={meal.id}
                  onClick={() => setSelectedMeal(meal.id)}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileTap={{ scale: 0.97 }}
                  className={`p-4 rounded-2xl flex flex-col items-center gap-2 transition-all border ${
                    selectedMeal === meal.id
                      ? `bg-gradient-to-br ${meal.gradient} shadow-lg border-transparent`
                      : "bg-muted/50 border-border/50 hover:bg-muted"
                  }`}
                >
                  <Icon className={`w-7 h-7 ${selectedMeal === meal.id ? 'text-white' : 'text-muted-foreground'}`} />
                  <span className={`text-sm font-medium ${selectedMeal === meal.id ? 'text-white' : 'text-foreground'}`}>
                    {meal.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Search Foods */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <label className="text-sm font-semibold text-foreground mb-3 block">Add Foods</label>
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search foods..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          {/* Quick Add Foods */}
          <div className="flex flex-wrap gap-2">
            {filteredFoods.map((food, index) => (
              <motion.button
                key={food.name}
                onClick={() => handleAddFood(food)}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 + index * 0.03 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2.5 rounded-full bg-muted/50 border border-border/50 text-sm hover:bg-success/20 hover:border-success/50 transition-all flex items-center gap-2"
              >
                <span>{food.emoji}</span>
                <span className="text-foreground">{food.name}</span>
                <span className="text-xs text-muted-foreground">{food.calories}cal</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Selected Foods */}
        {selectedFoods.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground">Your Meal</label>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-success/20">
                <Flame className="w-4 h-4 text-success" />
                <span className="text-sm font-semibold text-success">{totalCalories} cal</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {selectedFoods.map((food, index) => (
                  <motion.div
                    key={`${food.name}-${index}`}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border/50"
                  >
                    <span className="text-2xl">{food.emoji}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{food.name}</p>
                      <p className="text-xs text-muted-foreground">{food.calories} calories</p>
                    </div>
                    <motion.button
                      onClick={() => handleRemoveFood(index)}
                      whileTap={{ scale: 0.9 }}
                      className="w-8 h-8 rounded-full bg-destructive/20 flex items-center justify-center text-destructive hover:bg-destructive/30 transition-colors"
                    >
                      ×
                    </motion.button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Save Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onClick={handleSave}
          disabled={!selectedMeal || selectedFoods.length === 0 || isSaving}
          whileTap={{ scale: 0.98 }}
          className={`w-full py-4 rounded-2xl text-base font-bold flex items-center justify-center gap-2 transition-all ${
            selectedMeal && selectedFoods.length > 0
              ? "bg-gradient-to-r from-success to-secondary text-white shadow-lg shadow-success/30"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Utensils className="w-5 h-5" />
          {isSaving ? "Saving..." : "Save Meal"}
        </motion.button>

        <div className="h-8" />
      </MobileContent>

      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-card border border-border/50 rounded-3xl p-8 flex flex-col items-center gap-4 mx-6"
            >
              <div className="w-16 h-16 rounded-full bg-success flex items-center justify-center">
                <Check className="w-8 h-8 text-white" />
              </div>
              <p className="text-lg font-semibold text-foreground">Meal logged!</p>
              <p className="text-sm text-muted-foreground text-center">Great job tracking your nutrition.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileLayout>
  );
}
