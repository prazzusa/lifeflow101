import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { ArrowLeft, Utensils, Search, Flame, Check, Coffee, Sun, Moon, Cookie, Camera, Barcode, Plus, Loader2, Globe, Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { FoodDetailSheet, FoodItem, SelectedFood } from "@/components/FoodDetailSheet";
import { CustomFoodSheet } from "@/components/CustomFoodSheet";
import { useToast } from "@/hooks/use-toast";

const mealTypes = [
  { id: "breakfast", label: "Breakfast", icon: Coffee, gradient: "from-warning to-warning/80" },
  { id: "lunch", label: "Lunch", icon: Sun, gradient: "from-success to-secondary" },
  { id: "dinner", label: "Dinner", icon: Moon, gradient: "from-accent to-primary" },
  { id: "snack", label: "Snack", icon: Cookie, gradient: "from-primary to-secondary" },
];

// Enhanced food data with macros and serving info
const quickFoods: FoodItem[] = [
  { name: "Oatmeal", emoji: "🥣", baseCalories: 150, baseServing: 100, servingUnit: "g", macros: { protein: 5, carbs: 27, fat: 3 } },
  { name: "Grilled Chicken", emoji: "🍗", baseCalories: 165, baseServing: 100, servingUnit: "g", macros: { protein: 31, carbs: 0, fat: 3.6 } },
  { name: "Salad", emoji: "🥗", baseCalories: 120, baseServing: 150, servingUnit: "g", macros: { protein: 3, carbs: 12, fat: 7 } },
  { name: "Banana", emoji: "🍌", baseCalories: 89, baseServing: 1, servingUnit: "piece", macros: { protein: 1.1, carbs: 23, fat: 0.3 } },
  { name: "Yogurt", emoji: "🥛", baseCalories: 100, baseServing: 150, servingUnit: "g", macros: { protein: 10, carbs: 12, fat: 2 } },
  { name: "Sandwich", emoji: "🥪", baseCalories: 350, baseServing: 1, servingUnit: "piece", macros: { protein: 15, carbs: 35, fat: 15 } },
  { name: "Rice Bowl", emoji: "🍚", baseCalories: 400, baseServing: 250, servingUnit: "g", macros: { protein: 8, carbs: 80, fat: 4 } },
  { name: "Smoothie", emoji: "🥤", baseCalories: 180, baseServing: 300, servingUnit: "ml", macros: { protein: 5, carbs: 35, fat: 2 } },
  { name: "Milk", emoji: "🥛", baseCalories: 103, baseServing: 250, servingUnit: "ml", macros: { protein: 8, carbs: 12, fat: 2.4 } },
  { name: "Orange Juice", emoji: "🍊", baseCalories: 112, baseServing: 250, servingUnit: "ml", macros: { protein: 1.7, carbs: 26, fat: 0.5 } },
  { name: "Protein Shake", emoji: "🥤", baseCalories: 150, baseServing: 350, servingUnit: "ml", macros: { protein: 25, carbs: 8, fat: 2 } },
  { name: "Eggs", emoji: "🥚", baseCalories: 155, baseServing: 2, servingUnit: "piece", macros: { protein: 13, carbs: 1.1, fat: 11 } },
  { name: "Avocado", emoji: "🥑", baseCalories: 160, baseServing: 100, servingUnit: "g", macros: { protein: 2, carbs: 9, fat: 15 } },
  { name: "Almonds", emoji: "🥜", baseCalories: 164, baseServing: 28, servingUnit: "g", macros: { protein: 6, carbs: 6, fat: 14 } },
];

export default function LogFoodPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedMeal, setSelectedMeal] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFoods, setSelectedFoods] = useState<SelectedFood[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Food detail sheet state
  const [foodDetailOpen, setFoodDetailOpen] = useState(false);
  const [selectedFoodItem, setSelectedFoodItem] = useState<FoodItem | null>(null);
  
  // Custom food sheet state
  const [customFoodOpen, setCustomFoodOpen] = useState(false);
  
  // USDA search state
  const [usdaResults, setUsdaResults] = useState<FoodItem[]>([]);
  const [isSearchingUsda, setIsSearchingUsda] = useState(false);
  const [showUsdaResults, setShowUsdaResults] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Favorites state
  const [favorites, setFavorites] = useState<FoodItem[]>([]);
  const [showFavorites, setShowFavorites] = useState(true);

  // Scan modal state and refs
  const [showScanModal, setShowScanModal] = useState<null | 'barcode' | 'meal'>(null);
  const [scannerSupported, setScannerSupported] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [mealScanResult, setMealScanResult] = useState<FoodItem[] | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Fetch favorites on mount
  useEffect(() => {
    const fetchFavorites = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('favorite_foods')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data) {
        setFavorites(data.map(f => ({
          id: f.id,
          name: f.name,
          emoji: f.emoji,
          baseCalories: f.base_calories,
          baseServing: f.base_serving,
          servingUnit: f.serving_unit as FoodItem['servingUnit'],
          macros: {
            protein: Number(f.protein),
            carbs: Number(f.carbs),
            fat: Number(f.fat),
          },
        })));
      }
    };

    fetchFavorites();
  }, []);

  // Search USDA when query changes
  useEffect(() => {
    if (searchQuery.length < 2) {
      setUsdaResults([]);
      setShowUsdaResults(false);
      return;
    }

    // Debounce search
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setIsSearchingUsda(true);
      try {
        const { data, error } = await supabase.functions.invoke('search-food', {
          body: { query: searchQuery, pageSize: 8 },
        });

        if (!error && data?.foods) {
          setUsdaResults(data.foods);
          setShowUsdaResults(true);
        }
      } catch (err) {
        console.error('USDA search error:', err);
      } finally {
        setIsSearchingUsda(false);
      }
    }, 400);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const totalCalories = selectedFoods.reduce((sum, food) => sum + food.calories, 0);
  const totalMacros = selectedFoods.reduce(
    (acc, food) => ({
      protein: acc.protein + food.adjustedMacros.protein,
      carbs: acc.carbs + food.adjustedMacros.carbs,
      fat: acc.fat + food.adjustedMacros.fat,
    }),
    { protein: 0, carbs: 0, fat: 0 }
  );

  const handleFoodTap = (food: FoodItem) => {
    setSelectedFoodItem(food);
    setFoodDetailOpen(true);
  };

  const handleAddFood = (food: SelectedFood) => {
    setSelectedFoods(prev => [...prev, food]);
  };

  const isFoodFavorite = (food: FoodItem) => {
    return favorites.some(f => f.name === food.name);
  };

  const handleToggleFavorite = async (food: FoodItem) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const existingFavorite = favorites.find(f => f.name === food.name);
    
    if (existingFavorite) {
      // Remove from favorites
      await supabase
        .from('favorite_foods')
        .delete()
          .eq('id', existingFavorite.id)
          .eq('user_id', user.id);
      
      setFavorites(prev => prev.filter(f => f.id !== existingFavorite.id));
      toast({
        title: "Removed from favorites",
        description: `${food.name} has been removed from your favorites.`,
      });
    } else {
      // Add to favorites
      const { data, error } = await supabase
        .from('favorite_foods')
        .insert({
          user_id: user.id,
          name: food.name,
          emoji: food.emoji,
          base_calories: food.baseCalories,
          base_serving: food.baseServing,
          serving_unit: food.servingUnit,
          protein: food.macros.protein,
          carbs: food.macros.carbs,
          fat: food.macros.fat,
        })
        .select()
        .single();

      if (!error && data) {
        setFavorites(prev => [{
          id: data.id,
          name: data.name,
          emoji: data.emoji,
          baseCalories: data.base_calories,
          baseServing: data.base_serving,
          servingUnit: data.serving_unit as FoodItem['servingUnit'],
          macros: {
            protein: Number(data.protein),
            carbs: Number(data.carbs),
            fat: Number(data.fat),
          },
        }, ...prev]);
        toast({
          title: "Added to favorites",
          description: `${food.name} has been added to your favorites.`,
        });
      }
    }
  };

  const handleRemoveFood = (index: number) => {
    setSelectedFoods(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!selectedMeal || selectedFoods.length === 0 || isSaving) return;
    setIsSaving(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Sign in required",
          description: "Please sign in to log meals.",
          variant: "destructive",
        });
        setIsSaving(false);
        return;
      }

      await supabase.from('food_logs').insert({
        user_id: user.id,
        meal_type: selectedMeal,
        foods: selectedFoods as unknown as any,
        total_calories: totalCalories,
        log_date: format(new Date(), 'yyyy-MM-dd'),
      });
      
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

          {/* Scan Options */}
          <div className="flex gap-2 mb-4">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={async () => {
                setShowScanModal('barcode');
                setScanResult(null);
                setMealScanResult(null);
                // feature detection for BarcodeDetector
                const supported = typeof (window as any).BarcodeDetector !== 'undefined';
                setScannerSupported(supported);
                setIsScanning(false);
              }}
              className="flex-1 px-3 py-2 rounded-2xl bg-gradient-to-r from-accent to-primary text-white text-sm flex items-center gap-2 shadow-md hover:opacity-95"
            >
              <Barcode className="w-4 h-4 text-white" />
              <span>Barcode Scan</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setShowScanModal('meal');
                setScanResult(null);
                setMealScanResult(null);
                setIsScanning(false);
              }}
              className="flex-1 px-3 py-2 rounded-2xl bg-gradient-to-r from-warning to-success text-white text-sm flex items-center gap-2 shadow-md hover:opacity-95"
            >
              <Camera className="w-4 h-4 text-white" />
              <span>Meal Scan</span>
            </motion.button>
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search foods or USDA database..."
              className="w-full pl-12 pr-12 py-3.5 rounded-2xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
            {isSearchingUsda && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground animate-spin" />
            )}
          </div>

          {/* USDA Search Results */}
          {showUsdaResults && usdaResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <Globe className="w-4 h-4 text-primary" />
                <span className="text-xs font-semibold text-primary">USDA Database Results</span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {usdaResults.map((food, index) => (
                  <motion.button
                    key={`usda-${food.name}-${index}`}
                    onClick={() => {
                      handleFoodTap(food);
                      setShowUsdaResults(false);
                    }}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-all text-left"
                  >
                    <span className="text-xl">{food.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{food.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {food.baseCalories} cal • P: {food.macros.protein}g C: {food.macros.carbs}g F: {food.macros.fat}g
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Custom Food Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setCustomFoodOpen(true)}
            className="w-full mb-4 p-3 rounded-xl bg-gradient-to-r from-secondary/20 to-accent/20 border border-secondary/30 flex items-center gap-3 hover:from-secondary/30 hover:to-accent/30 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">Add Custom Food</p>
              <p className="text-xs text-muted-foreground">Enter your own food with macros</p>
            </div>
          </motion.button>

          {/* Favorites Section */}
          {favorites.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4"
            >
              <button
                onClick={() => setShowFavorites(!showFavorites)}
                className="flex items-center gap-2 mb-2 w-full"
              >
                <Heart className="w-4 h-4 text-destructive fill-destructive" />
                <span className="text-xs font-semibold text-destructive">My Favorites</span>
                <span className="text-xs text-muted-foreground">({favorites.length})</span>
                <span className="text-xs text-muted-foreground ml-auto">
                  {showFavorites ? '▼' : '▶'}
                </span>
              </button>
              <AnimatePresence>
                {showFavorites && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-wrap gap-2 overflow-hidden"
                  >
                    {favorites.map((food, index) => (
                      <motion.button
                        key={`fav-${food.id}`}
                        onClick={() => handleFoodTap(food)}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.03 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-2.5 rounded-full bg-destructive/10 border border-destructive/30 text-sm hover:bg-destructive/20 transition-all flex items-center gap-2"
                      >
                        <span>{food.emoji}</span>
                        <span className="text-foreground">{food.name}</span>
                        <Heart className="w-3 h-3 text-destructive fill-destructive" />
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Quick Add Foods */}
          <div className="mb-2">
            <span className="text-xs font-semibold text-muted-foreground">Quick Add</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {filteredFoods.map((food, index) => (
              <motion.button
                key={food.name}
                onClick={() => handleFoodTap(food)}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 + index * 0.03 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2.5 rounded-full bg-muted/50 border border-border/50 text-sm hover:bg-success/20 hover:border-success/50 transition-all flex items-center gap-2"
              >
                <span>{food.emoji}</span>
                <span className="text-foreground">{food.name}</span>
                <span className="text-xs text-muted-foreground">{food.baseCalories}cal</span>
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

            {/* Macro Summary */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2 rounded-xl bg-success/10 border border-success/20 text-center">
                <p className="text-lg font-bold text-success">{Math.round(totalMacros.protein)}g</p>
                <p className="text-xs text-muted-foreground">Protein</p>
              </div>
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-center">
                <p className="text-lg font-bold text-primary">{Math.round(totalMacros.carbs)}g</p>
                <p className="text-xs text-muted-foreground">Carbs</p>
              </div>
              <div className="p-2 rounded-xl bg-accent/10 border border-accent/20 text-center">
                <p className="text-lg font-bold text-accent">{Math.round(totalMacros.fat)}g</p>
                <p className="text-xs text-muted-foreground">Fat</p>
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
                      <p className="text-xs text-muted-foreground">
                        {food.servingSize} {food.servingUnit} • {food.calories} cal
                      </p>
                      <p className="text-xs text-muted-foreground/70">
                        P: {food.adjustedMacros.protein}g · C: {food.adjustedMacros.carbs}g · F: {food.adjustedMacros.fat}g
                      </p>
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

        {/* Scan Modal */}
        <AnimatePresence>
          {showScanModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-card border border-border/50 rounded-3xl p-4 w-[92%] max-w-md mx-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-foreground">{showScanModal === 'barcode' ? 'Barcode Scan' : 'Meal Scan'}</h3>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      // stop media stream
                      if (streamRef.current) {
                        streamRef.current.getTracks().forEach(t => t.stop());
                        streamRef.current = null;
                      }
                      setShowScanModal(null);
                    }}
                    className="text-muted-foreground"
                  >
                    Close
                  </motion.button>
                </div>

                {/* Video / Canvas area */}
                <div className="w-full h-56 rounded-xl overflow-hidden bg-muted/50 flex items-center justify-center mb-3">
                  {showScanModal === 'barcode' ? (
                    <div className="w-full h-full relative">
                      <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline />
                      {!scannerSupported && (
                        <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Your browser does not support BarcodeDetector. Try this on mobile or use a native build.</div>
                      )}
                    </div>
                  ) : (
                    <div className="w-full h-full relative flex items-center justify-center flex-col gap-3">
                      <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline />
                      <button
                        onClick={async () => {
                          if (!videoRef.current) return;
                          const video = videoRef.current;
                          const canvas = document.createElement('canvas');
                          canvas.width = video.videoWidth || 640;
                          canvas.height = video.videoHeight || 480;
                          const ctx = canvas.getContext('2d');
                          if (!ctx) return;
                          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                          canvas.toBlob(async (blob) => {
                            if (!blob) return;
                            // Mock meal recognition: in real app, POST blob to recognition service
                            setIsScanning(true);
                            // Mock meal recognition with proper FoodItem format
                            const results = await new Promise<FoodItem[]>((res) => setTimeout(() => res([
                              quickFoods.find(f => f.name === 'Salad')!,
                              quickFoods.find(f => f.name === 'Grilled Chicken')!,
                            ].filter(Boolean)), 1200));
                            setMealScanResult(results);
                            setIsScanning(false);
                            // stop camera
                            if (streamRef.current) {
                              streamRef.current.getTracks().forEach(t => t.stop());
                              streamRef.current = null;
                            }
                          }, 'image/jpeg');
                        }}
                        className="px-4 py-2 rounded-full bg-primary text-white"
                      >
                        {isScanning ? 'Scanning...' : 'Capture & Scan'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Showing results */}
                <div className="space-y-2">
                  {scanResult && (
                    <div className="text-sm text-muted-foreground">Detected value: <span className="text-foreground font-semibold">{scanResult}</span></div>
                  )}

                  {mealScanResult && (
                    <div className="space-y-2">
                      <div className="text-sm font-semibold text-foreground">Recognized Foods</div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {mealScanResult.map((f, i) => (
                          <button
                            key={`${f.name}-${i}`}
                            onClick={() => {
                              handleFoodTap(f);
                              setShowScanModal(null);
                            }}
                            className="px-3 py-2 rounded-full bg-muted/50 border border-border/50 text-sm flex items-center gap-2"
                          >
                            <span>{f.emoji}</span>
                            <span className="text-foreground">{f.name}</span>
                            <span className="text-xs text-muted-foreground">{f.baseCalories}cal</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {!mealScanResult && showScanModal === 'meal' && (
                    <div className="text-sm text-muted-foreground">Take a photo of your meal and tap <span className="text-foreground font-semibold">Capture & Scan</span>.</div>
                  )}

                  {/* Start barcode scanning button */}
                  {showScanModal === 'barcode' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={async () => {
                          if (!videoRef.current) return;

                          try {
                            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                            streamRef.current = stream;
                            videoRef.current.srcObject = stream as any;
                            await videoRef.current.play();

                            const Detector = (window as any).BarcodeDetector;
                            if (!Detector) {
                              setScannerSupported(false);
                              return;
                            }

                            setScannerSupported(true);
                            setIsScanning(true);

                            const detector = new Detector({ formats: ['ean_13', 'upc_a', 'upc_e', 'code_128', 'qr_code'] });

                            const poll = async () => {
                              if (!videoRef.current) return;
                              try {
                                const detections = await detector.detect(videoRef.current);
                                if (detections && detections.length > 0) {
                                  const val = detections[0].rawValue || detections[0].rawData;
                                  setScanResult(val);
                                  // Mock fetching food by barcode - open detail sheet
                                  const mockFood: FoodItem = { 
                                    name: 'Protein Bar', 
                                    emoji: '🍫', 
                                    baseCalories: 220, 
                                    baseServing: 1, 
                                    servingUnit: 'piece', 
                                    macros: { protein: 20, carbs: 25, fat: 8 } 
                                  };
                                  // stop stream
                                  if (streamRef.current) {
                                    streamRef.current.getTracks().forEach(t => t.stop());
                                    streamRef.current = null;
                                  }
                                  setIsScanning(false);
                                  setShowScanModal(null);
                                  handleFoodTap(mockFood);
                                  return;
                                }
                              } catch (err) {
                                console.error('Barcode detect error', err);
                              }
                              if (isScanning && videoRef.current) setTimeout(poll, 300);
                            };

                            poll();
                          } catch (err) {
                            console.error('Camera error', err);
                          }
                        }}
                        className="px-3 py-2 rounded-full bg-primary text-white"
                      >
                        {isScanning ? 'Scanning...' : 'Start Barcode Scan'}
                      </button>

                      <button
                        onClick={() => {
                          // fallback: enter code manually
                          const code = prompt('Enter barcode value manually');
                          if (code) {
                            setScanResult(code);
                            const mockFood: FoodItem = { 
                              name: 'Product (manual)', 
                              emoji: '🍫', 
                              baseCalories: 200, 
                              baseServing: 1, 
                              servingUnit: 'piece', 
                              macros: { protein: 10, carbs: 20, fat: 5 } 
                            };
                            setShowScanModal(null);
                            handleFoodTap(mockFood);
                          }
                        }}
                        className="px-3 py-2 rounded-full bg-muted/50 border border-border/50"
                      >
                        Enter Manually
                      </button>
                    </div>
                  )}
                </div>

              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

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

      {/* Food Detail Sheet */}
      <FoodDetailSheet
        open={foodDetailOpen}
        onOpenChange={setFoodDetailOpen}
        food={selectedFoodItem}
        onAddFood={handleAddFood}
        isFavorite={selectedFoodItem ? isFoodFavorite(selectedFoodItem) : false}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Custom Food Sheet */}
      <CustomFoodSheet
        open={customFoodOpen}
        onOpenChange={setCustomFoodOpen}
        onAddFood={handleAddFood}
      />
    </MobileLayout>
  );
}
