import { motion } from "framer-motion";
import { Drawer } from "vaul";
import { Minus, Plus, Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface FoodItem {
  id?: string; // for favorites
  name: string;
  emoji: string;
  baseCalories: number; // per base serving
  baseServing: number;
  servingUnit: "g" | "ml" | "oz" | "cup" | "piece";
  macros: {
    protein: number; // per base serving
    carbs: number;
    fat: number;
  };
}

export interface SelectedFood extends FoodItem {
  servingSize: number;
  calories: number;
  adjustedMacros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

interface FoodDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  food: FoodItem | null;
  onAddFood: (food: SelectedFood) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (food: FoodItem) => void;
}

const unitLabels: Record<string, string> = {
  g: "grams",
  ml: "ml",
  oz: "oz",
  cup: "cup",
  piece: "piece(s)",
};

const unitSteps: Record<string, number> = {
  g: 10,
  ml: 50,
  oz: 1,
  cup: 0.25,
  piece: 1,
};

export function FoodDetailSheet({ open, onOpenChange, food, onAddFood, isFavorite, onToggleFavorite }: FoodDetailSheetProps) {
  const [servingSize, setServingSize] = useState(food?.baseServing || 100);

  useEffect(() => {
    if (food) {
      setServingSize(food.baseServing);
    }
  }, [food]);

  if (!food) return null;

  const multiplier = servingSize / food.baseServing;
  const adjustedCalories = Math.round(food.baseCalories * multiplier);
  const adjustedMacros = {
    protein: Math.round(food.macros.protein * multiplier * 10) / 10,
    carbs: Math.round(food.macros.carbs * multiplier * 10) / 10,
    fat: Math.round(food.macros.fat * multiplier * 10) / 10,
  };

  const step = unitSteps[food.servingUnit] || 10;
  const minServing = step;

  const handleAdd = () => {
    onAddFood({
      ...food,
      servingSize,
      calories: adjustedCalories,
      adjustedMacros,
    });
    onOpenChange(false);
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 rounded-t-[28px] bg-card border-t border-border/50 px-5 pb-8 pt-3 outline-none">
          {/* Grab Handle */}
          <div className="flex justify-center mb-4">
            <div className="w-10 h-[5px] rounded-full bg-muted-foreground/30" />
          </div>

          <Drawer.Title className="sr-only">Food Details</Drawer.Title>

          {/* Food Header */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center text-4xl">
              {food.emoji}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-foreground">{food.name}</h3>
              <p className="text-sm text-muted-foreground">
                {food.baseCalories} cal per {food.baseServing} {unitLabels[food.servingUnit]}
              </p>
            </div>
            {onToggleFavorite && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => onToggleFavorite(food)}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                  isFavorite 
                    ? "bg-destructive/20 text-destructive" 
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`} />
              </motion.button>
            )}
          </div>

          {/* Serving Size Stepper */}
          <div className="mb-6">
            <label className="text-sm font-semibold text-foreground mb-3 block">Serving Size</label>
            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/50 border border-border/50">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setServingSize(Math.max(minServing, servingSize - step))}
                className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors"
              >
                <Minus className="w-5 h-5" />
              </motion.button>
              
              <div className="text-center">
                <span className="text-3xl font-bold text-foreground">
                  {food.servingUnit === "cup" ? servingSize.toFixed(2) : servingSize}
                </span>
                <span className="text-lg text-muted-foreground ml-2">{unitLabels[food.servingUnit]}</span>
              </div>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setServingSize(servingSize + step)}
                className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </motion.button>
            </div>
          </div>

          {/* Macros Display */}
          <div className="mb-6">
            <label className="text-sm font-semibold text-foreground mb-3 block">Nutrition Facts</label>
            <div className="grid grid-cols-4 gap-3">
              {/* Calories */}
              <div className="p-3 rounded-xl bg-gradient-to-br from-warning/20 to-warning/5 border border-warning/30 text-center">
                <p className="text-2xl font-bold text-warning">{adjustedCalories}</p>
                <p className="text-xs text-muted-foreground mt-1">Calories</p>
              </div>
              
              {/* Protein */}
              <div className="p-3 rounded-xl bg-gradient-to-br from-success/20 to-success/5 border border-success/30 text-center">
                <p className="text-2xl font-bold text-success">{adjustedMacros.protein}</p>
                <p className="text-xs text-muted-foreground mt-1">Protein (g)</p>
              </div>
              
              {/* Carbs */}
              <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 text-center">
                <p className="text-2xl font-bold text-primary">{adjustedMacros.carbs}</p>
                <p className="text-xs text-muted-foreground mt-1">Carbs (g)</p>
              </div>
              
              {/* Fat */}
              <div className="p-3 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5 border border-accent/30 text-center">
                <p className="text-2xl font-bold text-accent">{adjustedMacros.fat}</p>
                <p className="text-xs text-muted-foreground mt-1">Fat (g)</p>
              </div>
            </div>
          </div>

          {/* Add Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleAdd}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-success to-secondary text-white text-base font-bold shadow-lg shadow-success/30"
          >
            Add to Meal
          </motion.button>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
