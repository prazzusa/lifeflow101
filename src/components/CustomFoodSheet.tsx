import { motion } from "framer-motion";
import { Drawer } from "vaul";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { SelectedFood } from "@/components/FoodDetailSheet";

interface CustomFoodSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddFood: (food: SelectedFood) => void;
}

const servingUnits = [
  { value: "g", label: "Grams" },
  { value: "ml", label: "Milliliters" },
  { value: "oz", label: "Ounces" },
  { value: "piece", label: "Piece(s)" },
  { value: "cup", label: "Cup(s)" },
];

export function CustomFoodSheet({ open, onOpenChange, onAddFood }: CustomFoodSheetProps) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🍽️");
  const [calories, setCalories] = useState(100);
  const [protein, setProtein] = useState(0);
  const [carbs, setCarbs] = useState(0);
  const [fat, setFat] = useState(0);
  const [servingSize, setServingSize] = useState(100);
  const [servingUnit, setServingUnit] = useState<"g" | "ml" | "oz" | "piece" | "cup">("g");

  const resetForm = () => {
    setName("");
    setEmoji("🍽️");
    setCalories(100);
    setProtein(0);
    setCarbs(0);
    setFat(0);
    setServingSize(100);
    setServingUnit("g");
  };

  const handleAdd = () => {
    if (!name.trim()) return;

    const food: SelectedFood = {
      name: name.trim(),
      emoji,
      baseCalories: calories,
      baseServing: servingSize,
      servingUnit,
      macros: { protein, carbs, fat },
      servingSize,
      calories,
      adjustedMacros: { protein, carbs, fat },
    };

    onAddFood(food);
    resetForm();
    onOpenChange(false);
  };

  const commonEmojis = ["🍽️", "🥗", "🍲", "🥘", "🍛", "🥙", "🌮", "🍜", "🥡", "🍱"];

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 rounded-t-[28px] bg-card border-t border-border/50 px-5 pb-8 pt-3 outline-none max-h-[90vh] overflow-y-auto">
          {/* Grab Handle */}
          <div className="flex justify-center mb-4">
            <div className="w-10 h-[5px] rounded-full bg-muted-foreground/30" />
          </div>

          <Drawer.Title className="text-lg font-bold text-foreground mb-4">
            Add Custom Food
          </Drawer.Title>

          <div className="space-y-5">
            {/* Food Name & Emoji */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Food Name</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Homemade Pasta"
                  className="flex-1 px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="flex gap-2 mt-2">
                {commonEmojis.map((e) => (
                  <button
                    key={e}
                    onClick={() => setEmoji(e)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all ${
                      emoji === e
                        ? "bg-primary/20 border-2 border-primary"
                        : "bg-muted/50 border border-border/50"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            {/* Serving Size */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Serving Size</label>
              <div className="flex gap-2">
                <div className="flex-1 flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border/50">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setServingSize(Math.max(1, servingSize - 10))}
                    className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </motion.button>
                  <span className="text-xl font-bold text-foreground">{servingSize}</span>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setServingSize(servingSize + 10)}
                    className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </motion.button>
                </div>
                <select
                  value={servingUnit}
                  onChange={(e) => setServingUnit(e.target.value as typeof servingUnit)}
                  className="px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none"
                >
                  {servingUnits.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Calories */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Calories</label>
              <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-br from-warning/20 to-warning/5 border border-warning/30">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCalories(Math.max(0, calories - 10))}
                  className="w-10 h-10 rounded-lg bg-warning/20 flex items-center justify-center"
                >
                  <Minus className="w-4 h-4 text-warning" />
                </motion.button>
                <div className="text-center">
                  <span className="text-3xl font-bold text-warning">{calories}</span>
                  <span className="text-sm text-muted-foreground ml-1">kcal</span>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCalories(calories + 10)}
                  className="w-10 h-10 rounded-lg bg-warning/20 flex items-center justify-center"
                >
                  <Plus className="w-4 h-4 text-warning" />
                </motion.button>
              </div>
            </div>

            {/* Macros */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground">Macronutrients (grams)</label>
              
              {/* Protein */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-success/10 border border-success/20">
                <span className="text-sm font-medium text-success">Protein</span>
                <div className="flex items-center gap-3">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setProtein(Math.max(0, protein - 1))}
                    className="w-8 h-8 rounded-lg bg-success/20 flex items-center justify-center"
                  >
                    <Minus className="w-3 h-3 text-success" />
                  </motion.button>
                  <span className="text-xl font-bold text-success w-12 text-center">{protein}</span>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setProtein(protein + 1)}
                    className="w-8 h-8 rounded-lg bg-success/20 flex items-center justify-center"
                  >
                    <Plus className="w-3 h-3 text-success" />
                  </motion.button>
                </div>
              </div>

              {/* Carbs */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20">
                <span className="text-sm font-medium text-primary">Carbs</span>
                <div className="flex items-center gap-3">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCarbs(Math.max(0, carbs - 1))}
                    className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center"
                  >
                    <Minus className="w-3 h-3 text-primary" />
                  </motion.button>
                  <span className="text-xl font-bold text-primary w-12 text-center">{carbs}</span>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCarbs(carbs + 1)}
                    className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center"
                  >
                    <Plus className="w-3 h-3 text-primary" />
                  </motion.button>
                </div>
              </div>

              {/* Fat */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-accent/10 border border-accent/20">
                <span className="text-sm font-medium text-accent">Fat</span>
                <div className="flex items-center gap-3">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setFat(Math.max(0, fat - 1))}
                    className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center"
                  >
                    <Minus className="w-3 h-3 text-accent" />
                  </motion.button>
                  <span className="text-xl font-bold text-accent w-12 text-center">{fat}</span>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setFat(fat + 1)}
                    className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center"
                  >
                    <Plus className="w-3 h-3 text-accent" />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Add Button */}
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleAdd}
              disabled={!name.trim()}
              className={`w-full py-4 rounded-2xl text-base font-bold transition-all ${
                name.trim()
                  ? "bg-gradient-to-r from-success to-secondary text-white shadow-lg shadow-success/30"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              Add to Meal
            </motion.button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
