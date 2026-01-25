import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Target, Plus, ArrowLeft, Dumbbell, Briefcase, User, Heart, BookOpen, DollarSign, Sparkles } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
import { GoalProgressCard } from "@/components/journal/GoalProgressCard";

interface Goal {
  id: string;
  title: string;
  description: string | null;
  target_value: number | null;
  current_value: number | null;
  status: string | null;
  start_date: string;
  end_date: string;
  category: string | null;
}

// Goal categories with color coding
export const goalCategories = [
  { id: "fitness", label: "Fitness", icon: Dumbbell, color: "#10B981", bgColor: "rgba(16, 185, 129, 0.15)" },
  { id: "career", label: "Career", icon: Briefcase, color: "#6D5DF6", bgColor: "rgba(109, 93, 246, 0.15)" },
  { id: "personal", label: "Personal", icon: User, color: "#F97316", bgColor: "rgba(249, 115, 22, 0.15)" },
  { id: "health", label: "Health", icon: Heart, color: "#EC4899", bgColor: "rgba(236, 72, 153, 0.15)" },
  { id: "learning", label: "Learning", icon: BookOpen, color: "#3B82F6", bgColor: "rgba(59, 130, 246, 0.15)" },
  { id: "finance", label: "Finance", icon: DollarSign, color: "#FBBF24", bgColor: "rgba(251, 191, 36, 0.15)" },
  { id: "general", label: "General", icon: Sparkles, color: "#8B5CF6", bgColor: "rgba(139, 92, 246, 0.15)" },
] as const;

export type GoalCategoryId = typeof goalCategories[number]["id"];

export function getCategoryConfig(categoryId: string | null) {
  return goalCategories.find(c => c.id === categoryId) || goalCategories.find(c => c.id === "general")!;
}

const periodConfig = {
  weekly: {
    title: "Weekly Goals",
    gradient: "from-[#10B981] to-[#34D399]",
    accentColor: "#10B981",
    getDateRange: () => ({
      start: startOfWeek(new Date(), { weekStartsOn: 1 }),
      end: endOfWeek(new Date(), { weekStartsOn: 1 }),
    }),
  },
  monthly: {
    title: "Monthly Goals",
    gradient: "from-[#6D5DF6] to-[#4F8BFF]",
    accentColor: "#6D5DF6",
    getDateRange: () => ({
      start: startOfMonth(new Date()),
      end: endOfMonth(new Date()),
    }),
  },
  yearly: {
    title: "Yearly Goals",
    gradient: "from-[#F97316] to-[#FBBF24]",
    accentColor: "#F97316",
    getDateRange: () => ({
      start: startOfYear(new Date()),
      end: endOfYear(new Date()),
    }),
  },
};

export default function GoalsPeriodPage() {
  const navigate = useNavigate();
  const { period } = useParams<{ period: string }>();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: "", description: "", target: "", category: "general" });
  const [isLoading, setIsLoading] = useState(false);

  const config = periodConfig[period as keyof typeof periodConfig] || periodConfig.weekly;

  useEffect(() => {
    fetchGoals();
  }, [period]);

  // Ensure we have a fresh session; mobile Safari can drop storage, so we gate writes with a toast.
  const getUserOrToast = async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error("Error getting session", error);
      toast.error("Could not verify session. Please sign in again.");
      return null;
    }
    const user = data.session?.user;
    if (!user) {
      toast.error("Session expired. Please sign in again.");
      return null;
    }
    return user;
  };

  const fetchGoals = async () => {
    const user = await getUserOrToast();
    if (!user) return;

    const { data, error } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .eq("goal_type", period)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch goals", error);
      toast.error("Unable to load goals right now.");
      return;
    }

    if (data) {
      setGoals(data as Goal[]);
    }
  };

  const handleCreateGoal = async () => {
    if (!newGoal.title.trim()) {
      toast.error("Please enter a goal title");
      return;
    }

    setIsLoading(true);
    const user = await getUserOrToast();
    if (!user) {
      setIsLoading(false);
      return;
    }

    const dateRange = config.getDateRange();

    const { error } = await supabase.from("goals").insert({
      user_id: user.id,
      title: newGoal.title.trim(),
      description: newGoal.description.trim() || null,
      target_value: newGoal.target ? parseFloat(newGoal.target) : 1,
      current_value: 0,
      goal_type: period,
      category: newGoal.category,
      status: "active",
      start_date: format(dateRange.start, "yyyy-MM-dd"),
      end_date: format(dateRange.end, "yyyy-MM-dd"),
    });

    if (error) {
      console.error("Failed to create goal", error);
      toast.error(error.message || "Failed to create goal");
    } else {
      toast.success("Goal created!");
      setNewGoal({ title: "", description: "", target: "", category: "general" });
      setIsSheetOpen(false);
      fetchGoals();
    }
    setIsLoading(false);
  };

  const handleToggleComplete = async (goal: Goal) => {
    const user = await getUserOrToast();
    if (!user) return;

    const newStatus = goal.status === "completed" ? "active" : "completed";
    const newCurrentValue = newStatus === "completed" ? (goal.target_value || 1) : goal.current_value;
    
    const { error } = await supabase
      .from("goals")
      .update({ 
        status: newStatus, 
        current_value: newCurrentValue,
        completed: newStatus === "completed", 
        completed_at: newStatus === "completed" ? new Date().toISOString() : null 
      })
      .eq("id", goal.id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Failed to update goal", error);
      toast.error(error.message || "Failed to update goal");
    } else {
      fetchGoals();
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    const user = await getUserOrToast();
    if (!user) return;

    const { error } = await supabase.from("goals").delete().eq("id", goalId).eq("user_id", user.id);
    if (error) {
      console.error("Failed to delete goal", error);
      toast.error(error.message || "Failed to delete goal");
    } else {
      toast.success("Goal deleted");
      fetchGoals();
    }
  };

  const handleIncrementGoal = async (goal: Goal, delta: number) => {
    const user = await getUserOrToast();
    if (!user) return;

    const newValue = Math.max(0, (goal.current_value || 0) + delta);
    const targetValue = goal.target_value || 1;
    const isNowComplete = newValue >= targetValue;
    
    const { error } = await supabase
      .from("goals")
      .update({ 
        current_value: newValue,
        status: isNowComplete ? "completed" : "active",
        completed: isNowComplete,
        completed_at: isNowComplete ? new Date().toISOString() : null,
      })
      .eq("id", goal.id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Failed to update progress", error);
      toast.error(error.message || "Failed to update progress");
    } else {
      if (isNowComplete && goal.status !== "completed") {
        toast.success("🎉 Goal completed!");
      }
      fetchGoals();
    }
  };

  const activeGoals = goals.filter((g) => g.status === "active");
  const completedGoals = goals.filter((g) => g.status === "completed");

  // Calculate overall progress
  const totalProgress = goals.length > 0 
    ? Math.round((completedGoals.length / goals.length) * 100) 
    : 0;

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b ${config.gradient.replace("from-", "from-").replace("to-", "to-")}/20 to-transparent blur-3xl pointer-events-none`} />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/journal/goals")}
              className="p-2 -ml-2 rounded-full hover:bg-[rgba(255,255,255,0.06)]"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5" style={{ color: config.accentColor }} />
              <h1 className={`text-xl font-bold bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent`}>
                {config.title}
              </h1>
            </div>
          </div>
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button size="sm" className={`bg-gradient-to-r ${config.gradient} text-white border-0`}>
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="bg-[#1A1F2E] border-[rgba(255,255,255,0.08)] rounded-t-3xl max-h-[85vh] overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="text-foreground">New {period?.charAt(0).toUpperCase()}{period?.slice(1)} Goal</SheetTitle>
              </SheetHeader>
              <div className="space-y-4 mt-4">
              <Input
                  placeholder="Goal title"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
                  className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)]"
                  autoFocus
                />
                <Textarea
                  placeholder="Description (optional)"
                  value={newGoal.description}
                  onChange={(e) => setNewGoal(prev => ({ ...prev, description: e.target.value }))}
                  className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)]"
                />

                {/* Category Selection */}
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Category</p>
                  <div className="grid grid-cols-4 gap-2">
                    {goalCategories.map((cat) => {
                      const Icon = cat.icon;
                      const isSelected = newGoal.category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setNewGoal(prev => ({ ...prev, category: cat.id }))}
                          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                            isSelected 
                              ? "ring-2 ring-offset-1 ring-offset-transparent" 
                              : "hover:bg-[rgba(255,255,255,0.06)]"
                          }`}
                          style={{ 
                            backgroundColor: isSelected ? cat.bgColor : "rgba(255,255,255,0.04)",
                            "--tw-ring-color": isSelected ? cat.color : undefined,
                          } as React.CSSProperties}
                        >
                          <Icon className="w-5 h-5" style={{ color: cat.color }} />
                          <span className="text-[10px] text-muted-foreground">{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <Input
                    type="number"
                    placeholder="Target value (e.g., 10 workouts, 5 books)"
                    value={newGoal.target}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, target: e.target.value }))}
                    className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)]"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Leave empty for a simple yes/no goal
                  </p>
                </div>
                <Button
                  onClick={handleCreateGoal}
                  disabled={isLoading}
                  className={`w-full bg-gradient-to-r ${config.gradient} text-white border-0`}
                >
                  Create Goal
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Overall Progress Summary */}
        {goals.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Overall Progress</span>
              <span className="text-sm font-medium" style={{ color: config.accentColor }}>
                {completedGoals.length}/{goals.length} completed
              </span>
            </div>
            <div className="h-3 bg-[rgba(255,255,255,0.1)] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${totalProgress}%` }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className={`h-full bg-gradient-to-r ${config.gradient} rounded-full`}
              />
            </div>
          </motion.div>
        )}

        {activeGoals.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground mb-3">Active</h2>
            <div className="space-y-3">
              {activeGoals.map((goal, index) => (
                <GoalProgressCard
                  key={goal.id}
                  goal={goal}
                  index={index}
                  accentColor={config.accentColor}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDeleteGoal}
                  onIncrement={handleIncrementGoal}
                />
              ))}
            </div>
          </div>
        )}

        {completedGoals.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground mb-3">Completed</h2>
            <div className="space-y-3">
              {completedGoals.map((goal, index) => (
                <GoalProgressCard
                  key={goal.id}
                  goal={goal}
                  index={index}
                  accentColor={config.accentColor}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDeleteGoal}
                  onIncrement={handleIncrementGoal}
                />
              ))}
            </div>
          </div>
        )}

        {goals.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No goals yet</p>
            <p className="text-sm text-muted-foreground mt-1">Tap Add to create your first goal</p>
          </motion.div>
        )}

        <div className="h-24" />
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
