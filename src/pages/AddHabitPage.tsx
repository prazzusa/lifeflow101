import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";

type Category = "personal" | "professional" | "fitness" | "financial";

const categories: { id: Category; label: string; color: string }[] = [
  { id: "personal", label: "Personal", color: "bg-habits" },
  { id: "professional", label: "Professional", color: "bg-focus" },
  { id: "fitness", label: "Fitness", color: "bg-fitness" },
  { id: "financial", label: "Financial", color: "bg-finance" },
];

const suggestedHabits = [
  { title: "Morning meditation", icon: "🧘", category: "personal" as Category },
  { title: "Exercise for 30 min", icon: "💪", category: "fitness" as Category },
  { title: "Drink 8 glasses of water", icon: "💧", category: "fitness" as Category },
  { title: "Review daily tasks", icon: "📋", category: "professional" as Category },
  { title: "Read for 20 min", icon: "📚", category: "personal" as Category },
  { title: "Track expenses", icon: "💰", category: "financial" as Category },
];

export default function AddHabitPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category>("personal");
  const [selectedIcon, setSelectedIcon] = useState("✨");
  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");

  const icons = ["✨", "🎯", "📚", "💪", "🧘", "💰", "📋", "🌟", "🎨", "🏃", "💧", "🌙"];

  const handleSave = () => {
    const habits = JSON.parse(localStorage.getItem("lifeflow_habits") || "[]");
    habits.push({
      id: Date.now().toString(),
      title,
      icon: selectedIcon,
      category: selectedCategory,
      completed: false,
    });
    localStorage.setItem("lifeflow_habits", JSON.stringify(habits));
    navigate("/");
  };

  const handleSuggestion = (habit: typeof suggestedHabits[0]) => {
    setTitle(habit.title);
    setSelectedIcon(habit.icon);
    setSelectedCategory(habit.category);
  };

  const canSave = title.trim().length > 0;

  return (
    <MobileLayout>
      <div className="px-6 pt-4 pb-2 flex items-center gap-4">
        <button
          onClick={() => navigate("/")}
          className="w-10 h-10 rounded-full bg-muted flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <h1 className="text-title-lg text-foreground">New Habit</h1>
      </div>

      <MobileContent>
        {/* Habit Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <label className="text-caption font-medium text-foreground mb-2 block">Habit Name</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Morning meditation"
            className="w-full px-4 py-4 rounded-2xl glass-card text-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </motion.div>

        {/* Icon Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <label className="text-caption font-medium text-foreground mb-2 block">Choose Icon</label>
          <div className="flex flex-wrap gap-2">
            {icons.map((icon) => (
              <button
                key={icon}
                onClick={() => setSelectedIcon(icon)}
                className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all ${
                  selectedIcon === icon
                    ? "glass-elevated border-2 border-primary"
                    : "glass-card border-2 border-transparent"
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Category */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <label className="text-caption font-medium text-foreground mb-2 block">Category</label>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`py-3 px-4 rounded-xl flex items-center gap-2 transition-all ${
                  selectedCategory === cat.id
                    ? "glass-elevated border-2 border-primary"
                    : "glass-card border-2 border-transparent"
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${cat.color}`} />
                <span className="text-caption text-foreground">{cat.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Frequency */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <label className="text-caption font-medium text-foreground mb-2 block">Frequency</label>
          <div className="flex gap-2">
            {(["daily", "weekly"] as const).map((freq) => (
              <button
                key={freq}
                onClick={() => setFrequency(freq)}
                className={`flex-1 py-3 rounded-xl transition-all ${
                  frequency === freq
                    ? "glass-elevated border-2 border-primary"
                    : "glass-card border-2 border-transparent"
                }`}
              >
                <span className="text-caption text-foreground capitalize">{freq}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Suggestions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <label className="text-caption font-medium text-foreground mb-2 block">Suggestions</label>
          <div className="flex flex-wrap gap-2">
            {suggestedHabits.map((habit) => (
              <button
                key={habit.title}
                onClick={() => handleSuggestion(habit)}
                className="px-3 py-2 rounded-full glass-card text-micro text-muted-foreground hover:text-foreground transition-colors"
              >
                {habit.icon} {habit.title}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Save Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          onClick={handleSave}
          disabled={!canSave}
          className={`w-full py-4 rounded-2xl text-body-lg font-semibold flex items-center justify-center gap-2 transition-all ${
            canSave
              ? "gradient-primary text-primary-foreground shadow-lg"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Check className="w-5 h-5" />
          Add Habit
        </motion.button>
      </MobileContent>
    </MobileLayout>
  );
}