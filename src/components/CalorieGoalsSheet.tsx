import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { X, Target, Flame } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CalorieGoalsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentGoals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  onGoalsUpdated: (goals: { calories: number; protein: number; carbs: number; fat: number }) => void;
}

const COLORS = {
  calories: "#FDBA2D",
  protein: "#4ADE80",
  carbs: "#60A5FA",
  fat: "#F59E0B",
};

const PRESETS = [
  { name: "Weight Loss", calories: 1500, protein: 130, carbs: 150, fat: 50 },
  { name: "Maintenance", calories: 2000, protein: 120, carbs: 250, fat: 65 },
  { name: "Muscle Gain", calories: 2500, protein: 180, carbs: 300, fat: 80 },
  { name: "High Protein", calories: 2200, protein: 200, carbs: 200, fat: 70 },
];

export function CalorieGoalsSheet({
  open,
  onOpenChange,
  currentGoals,
  onGoalsUpdated,
}: CalorieGoalsSheetProps) {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [goals, setGoals] = useState(currentGoals);

  useEffect(() => {
    if (open) {
      setGoals(currentGoals);
    }
  }, [open, currentGoals]);

  const handlePresetSelect = (preset: typeof PRESETS[0]) => {
    setGoals({
      calories: preset.calories,
      protein: preset.protein,
      carbs: preset.carbs,
      fat: preset.fat,
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Sign in required",
          description: "Please sign in to save your goals.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          calorie_goal: goals.calories,
          protein_goal: goals.protein,
          carbs_goal: goals.carbs,
          fat_goal: goals.fat,
        })
        .eq("user_id", user.id);

      if (error) throw error;

      onGoalsUpdated(goals);
      toast({
        title: "Goals updated",
        description: "Your nutrition goals have been saved.",
      });
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving goals:", error);
      toast({
        title: "Error",
        description: "Failed to save goals. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const totalMacroCalories = goals.protein * 4 + goals.carbs * 4 + goals.fat * 9;
  const caloriesDiff = goals.calories - totalMacroCalories;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl bg-card border-border">
        <SheetHeader className="pb-4">
          <SheetTitle className="flex items-center gap-2 text-foreground">
            <Target className="w-5 h-5 text-primary" />
            Set Your Daily Goals
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-6 overflow-y-auto max-h-[calc(85vh-140px)] pb-4">
          {/* Presets */}
          <div>
            <Label className="text-sm text-muted-foreground mb-2 block">Quick Presets</Label>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map((preset) => (
                <motion.button
                  key={preset.name}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handlePresetSelect(preset)}
                  className={`p-3 rounded-xl text-left transition-all border ${
                    goals.calories === preset.calories &&
                    goals.protein === preset.protein
                      ? "bg-primary/20 border-primary/50"
                      : "bg-muted/50 border-border/50 hover:bg-muted"
                  }`}
                >
                  <p className="text-sm font-medium text-foreground">{preset.name}</p>
                  <p className="text-xs text-muted-foreground">{preset.calories} kcal</p>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Calories Goal */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Flame className="w-4 h-4" style={{ color: COLORS.calories }} />
                Daily Calories
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={goals.calories}
                  onChange={(e) => setGoals({ ...goals, calories: parseInt(e.target.value) || 0 })}
                  className="w-24 text-right bg-muted/50 border-border/50"
                />
                <span className="text-sm text-muted-foreground">kcal</span>
              </div>
            </div>
            <Slider
              value={[goals.calories]}
              onValueChange={([val]) => setGoals({ ...goals, calories: val })}
              min={1000}
              max={4000}
              step={50}
              className="[&_[role=slider]]:bg-[#FDBA2D]"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1000</span>
              <span>4000</span>
            </div>
          </div>

          {/* Protein Goal */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.protein }} />
                Protein
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={goals.protein}
                  onChange={(e) => setGoals({ ...goals, protein: parseInt(e.target.value) || 0 })}
                  className="w-20 text-right bg-muted/50 border-border/50"
                />
                <span className="text-sm text-muted-foreground">g</span>
              </div>
            </div>
            <Slider
              value={[goals.protein]}
              onValueChange={([val]) => setGoals({ ...goals, protein: val })}
              min={30}
              max={300}
              step={5}
              className="[&_[role=slider]]:bg-[#4ADE80]"
            />
          </div>

          {/* Carbs Goal */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.carbs }} />
                Carbohydrates
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={goals.carbs}
                  onChange={(e) => setGoals({ ...goals, carbs: parseInt(e.target.value) || 0 })}
                  className="w-20 text-right bg-muted/50 border-border/50"
                />
                <span className="text-sm text-muted-foreground">g</span>
              </div>
            </div>
            <Slider
              value={[goals.carbs]}
              onValueChange={([val]) => setGoals({ ...goals, carbs: val })}
              min={50}
              max={500}
              step={10}
              className="[&_[role=slider]]:bg-[#60A5FA]"
            />
          </div>

          {/* Fat Goal */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.fat }} />
                Fat
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={goals.fat}
                  onChange={(e) => setGoals({ ...goals, fat: parseInt(e.target.value) || 0 })}
                  className="w-20 text-right bg-muted/50 border-border/50"
                />
                <span className="text-sm text-muted-foreground">g</span>
              </div>
            </div>
            <Slider
              value={[goals.fat]}
              onValueChange={([val]) => setGoals({ ...goals, fat: val })}
              min={20}
              max={200}
              step={5}
              className="[&_[role=slider]]:bg-[#F59E0B]"
            />
          </div>

          {/* Macro Summary */}
          <div className="rounded-xl p-4 bg-muted/30 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Calories from macros</span>
              <span className="text-sm font-medium text-foreground">{totalMacroCalories} kcal</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Difference from target</span>
              <span className={`text-sm font-medium ${Math.abs(caloriesDiff) > 100 ? "text-warning" : "text-success"}`}>
                {caloriesDiff > 0 ? "+" : ""}{caloriesDiff} kcal
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Protein: {goals.protein * 4} kcal • Carbs: {goals.carbs * 4} kcal • Fat: {goals.fat * 9} kcal
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-border/50">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full bg-primary hover:bg-primary/90"
          >
            {isSaving ? "Saving..." : "Save Goals"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
