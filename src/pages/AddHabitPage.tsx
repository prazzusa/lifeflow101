import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";
import { usePlan } from "@/hooks/usePlan";
import { FREE_LIMITS, isAtLimit } from "@/lib/planLimits";
import { PaywallSheet } from "@/components/paywall/PaywallSheet";

type Category = "personal" | "professional" | "fitness" | "financial";

const categories: { id: Category; label: string; color: string; gradient: string }[] = [
  { id: "personal", label: "Personal", color: "bg-primary", gradient: "from-primary to-accent" },
  { id: "professional", label: "Professional", color: "bg-accent", gradient: "from-accent to-primary" },
  { id: "fitness", label: "Fitness", color: "bg-success", gradient: "from-success to-secondary" },
  { id: "financial", label: "Financial", color: "bg-warning", gradient: "from-warning to-[hsl(45,86%,55%)]" },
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
  const [note, setNote] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category>("personal");
  const [selectedIcon, setSelectedIcon] = useState("✨");
  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");
  const [dynamicSuggestions, setDynamicSuggestions] = useState(suggestedHabits);
  const [isSaving, setIsSaving] = useState(false);
  const { plan } = usePlan();
  const [paywallOpen, setPaywallOpen] = useState(false);

  const icons = ["✨", "🎯", "📚", "💪", "🧘", "💰", "📋", "🌟", "🎨", "🏃", "💧", "🌙"];

  useEffect(() => {
    const saved = localStorage.getItem("goals360_habit_suggestions");
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0) {
        setDynamicSuggestions(parsed.suggestions);
      }
    } catch {
      setDynamicSuggestions(suggestedHabits);
    }
  }, []);

  const handleSave = async () => {
    if (isSaving || !title.trim()) return;
    setIsSaving(true);

    // Free plan habit cap
    if (plan === "free") {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { count } = await supabase
            .from("habits")
            .select("id", { count: "exact", head: true })
            .eq("user_id", user.id);
          if (count !== null && isAtLimit("free", "activeHabits", count)) {
            setIsSaving(false);
            setPaywallOpen(true);
            return;
          }
        }
      } catch {
        // fall through; the insert will still respect RLS
      }
    }

    const newHabit = {
      id: Date.now().toString(),
      title: title.trim(),
      icon: selectedIcon,
      category: selectedCategory,
      completed: false,
      note: note.trim() || undefined,
    };

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) throw new Error("No active session; please sign in again.");

      const { data, error } = await supabase
        .from("habits")
        .insert({
          user_id: user.id,
          title: newHabit.title,
          icon: newHabit.icon,
          category: newHabit.category,
          completed: false,
          completed_at: null,
          note: newHabit.note ?? null,
        })
        .select("id")
        .single();

      if (error) throw error;

      const habits = JSON.parse(localStorage.getItem("goals360_habits") || "[]");
      habits.push({ ...newHabit, id: data?.id ?? newHabit.id });
      localStorage.setItem("goals360_habits", JSON.stringify(habits));

      // Mark that user has set at least one habit (so they won't see welcome screen again)
      localStorage.setItem("goals360_has_habits", "true");

      // Clear suggestions if they were used
      localStorage.removeItem("goals360_habit_suggestions");

      // Force reload to show regular HomePage (since they now have habits)
      window.location.href = "/";
    } catch (error) {
      console.error("Error saving habit:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSuggestion = (habit: typeof suggestedHabits[0]) => {
    setTitle(habit.title);
    setSelectedIcon(habit.icon);
    setSelectedCategory(habit.category);
  };

  const canSave = title.trim().length > 0;
  const selectedCategoryData = categories.find(c => c.id === selectedCategory);

  return (
    <MobileLayout>
      {/* Header */}
      <div className="px-6 pt-4 pb-2 flex items-center gap-4 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-24 bg-gradient-to-b from-primary/20 to-transparent blur-3xl pointer-events-none" />
        <motion.button
          onClick={() => navigate("/")}
          whileTap={{ scale: 0.95 }}
          className="w-11 h-11 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center backdrop-blur-sm"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </motion.button>
        <h1 className="text-xl font-bold text-foreground bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          New Habit
        </h1>
      </div>

      <MobileContent>
        {/* Habit Name */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <label className="text-sm font-semibold text-foreground mb-2 block">Habit Name</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Morning meditation"
            className="w-full px-4 py-4 rounded-2xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
          />
        </motion.div>

        {/* Note Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6"
        >
          <label className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Note (optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add details about this habit..."
            rows={3}
            className="w-full px-4 py-4 rounded-2xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-none"
          />
        </motion.div>

        {/* Icon Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <label className="text-sm font-semibold text-foreground mb-2 block">Choose Icon</label>
          <div className="flex flex-wrap gap-2">
            {icons.map((icon) => (
              <motion.button
                key={icon}
                onClick={() => setSelectedIcon(icon)}
                whileTap={{ scale: 0.95 }}
                className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all ${
                  selectedIcon === icon
                    ? "bg-gradient-to-br from-primary/30 to-accent/30 border-2 border-primary shadow-lg shadow-primary/20"
                    : "bg-muted/50 border-2 border-transparent hover:bg-muted"
                }`}
              >
                {icon}
              </motion.button>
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
          <label className="text-sm font-semibold text-foreground mb-2 block">Category</label>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((cat) => (
              <motion.button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                whileTap={{ scale: 0.97 }}
                className={`py-3 px-4 rounded-xl flex items-center gap-3 transition-all ${
                  selectedCategory === cat.id
                    ? `bg-gradient-to-r ${cat.gradient} shadow-lg`
                    : "bg-muted/50 border border-border/50 hover:bg-muted"
                }`}
              >
                <div className={`w-4 h-4 rounded-full ${selectedCategory === cat.id ? 'bg-white/80' : cat.color}`} />
                <span className={`text-sm font-medium ${selectedCategory === cat.id ? 'text-white' : 'text-foreground'}`}>
                  {cat.label}
                </span>
              </motion.button>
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
          <label className="text-sm font-semibold text-foreground mb-2 block">Frequency</label>
          <div className="flex gap-3">
            {(["daily", "weekly"] as const).map((freq) => (
              <motion.button
                key={freq}
                onClick={() => setFrequency(freq)}
                whileTap={{ scale: 0.97 }}
                className={`flex-1 py-3 rounded-xl transition-all font-medium ${
                  frequency === freq
                    ? "bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/30"
                    : "bg-muted/50 border border-border/50 text-foreground hover:bg-muted"
                }`}
              >
                <span className="capitalize">{freq}</span>
              </motion.button>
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
          <label className="text-sm font-semibold text-foreground mb-2 block">Suggestions</label>
          <div className="flex flex-wrap gap-2">
            {dynamicSuggestions.map((habit, index) => (
              <motion.button
                key={habit.title}
                onClick={() => handleSuggestion(habit)}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2.5 rounded-full bg-muted/50 border border-border/50 text-sm text-muted-foreground hover:text-foreground hover:bg-muted hover:border-primary/30 transition-all"
              >
                {habit.icon} {habit.title}
              </motion.button>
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
          whileTap={canSave ? { scale: 0.98 } : {}}
          className={`w-full py-4 rounded-2xl text-base font-bold flex items-center justify-center gap-2 transition-all ${
            canSave
              ? `bg-gradient-to-r ${selectedCategoryData?.gradient || 'from-primary to-accent'} text-white shadow-lg shadow-primary/30`
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Check className="w-5 h-5" />
          Add Habit
        </motion.button>

        <div className="h-8" />
      </MobileContent>
      <PaywallSheet
        open={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        feature="unlimited_habits"
        currentPlan={plan}
      />
    </MobileLayout>
  );
}
