import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Target, Plus, ArrowLeft, Check, Trash2 } from "lucide-react";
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

interface Goal {
  id: string;
  title: string;
  description: string | null;
  target_value: number | null;
  current_value: number | null;
  status: string | null;
  start_date: string;
  end_date: string;
}

const periodConfig = {
  weekly: {
    title: "Weekly Goals",
    gradient: "from-[#10B981] to-[#34D399]",
    getDateRange: () => ({
      start: startOfWeek(new Date(), { weekStartsOn: 1 }),
      end: endOfWeek(new Date(), { weekStartsOn: 1 }),
    }),
  },
  monthly: {
    title: "Monthly Goals",
    gradient: "from-[#6D5DF6] to-[#4F8BFF]",
    getDateRange: () => ({
      start: startOfMonth(new Date()),
      end: endOfMonth(new Date()),
    }),
  },
  yearly: {
    title: "Yearly Goals",
    gradient: "from-[#F97316] to-[#FBBF24]",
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
  const [newGoal, setNewGoal] = useState({ title: "", description: "", target: "" });
  const [isLoading, setIsLoading] = useState(false);

  const config = periodConfig[period as keyof typeof periodConfig] || periodConfig.weekly;

  useEffect(() => {
    fetchGoals();
  }, [period]);

  const fetchGoals = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .eq("goal_type", period)
      .order("created_at", { ascending: false });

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
    const { data: { user } } = await supabase.auth.getUser();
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
      category: "general",
      status: "active",
      start_date: format(dateRange.start, "yyyy-MM-dd"),
      end_date: format(dateRange.end, "yyyy-MM-dd"),
    });

    if (error) {
      toast.error("Failed to create goal");
    } else {
      toast.success("Goal created!");
      setNewGoal({ title: "", description: "", target: "" });
      setIsSheetOpen(false);
      fetchGoals();
    }
    setIsLoading(false);
  };

  const handleToggleComplete = async (goal: Goal) => {
    const newStatus = goal.status === "completed" ? "active" : "completed";
    const { error } = await supabase
      .from("goals")
      .update({ status: newStatus, completed: newStatus === "completed", completed_at: newStatus === "completed" ? new Date().toISOString() : null })
      .eq("id", goal.id);

    if (error) {
      toast.error("Failed to update goal");
    } else {
      fetchGoals();
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    const { error } = await supabase.from("goals").delete().eq("id", goalId);
    if (error) {
      toast.error("Failed to delete goal");
    } else {
      toast.success("Goal deleted");
      fetchGoals();
    }
  };

  const activeGoals = goals.filter((g) => g.status === "active");
  const completedGoals = goals.filter((g) => g.status === "completed");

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
              <Target className="w-5 h-5 text-[#6D5DF6]" />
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
            <SheetContent side="bottom" className="bg-[#1A1F2E] border-[rgba(255,255,255,0.08)] rounded-t-3xl">
              <SheetHeader>
                <SheetTitle className="text-foreground">New {period?.charAt(0).toUpperCase()}{period?.slice(1)} Goal</SheetTitle>
              </SheetHeader>
              <div className="space-y-4 mt-4">
                <Input
                  placeholder="Goal title"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                  className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)]"
                />
                <Textarea
                  placeholder="Description (optional)"
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                  className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)]"
                />
                <Input
                  type="number"
                  placeholder="Target value (optional)"
                  value={newGoal.target}
                  onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
                  className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)]"
                />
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
        {activeGoals.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground mb-3">Active</h2>
            <div className="space-y-3">
              {activeGoals.map((goal, index) => (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggleComplete(goal)}
                      className="mt-1 w-5 h-5 rounded-full border-2 border-[rgba(255,255,255,0.3)] flex items-center justify-center"
                    >
                      {goal.status === "completed" && <Check className="w-3 h-3 text-green-400" />}
                    </button>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{goal.title}</h3>
                      {goal.description && (
                        <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                      )}
                      {goal.target_value && (
                        <p className="text-xs text-[#6D5DF6] mt-2">
                          Target: {goal.current_value || 0} / {goal.target_value}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="p-2 rounded-full hover:bg-[rgba(255,255,255,0.06)]"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {completedGoals.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground mb-3">Completed</h2>
            <div className="space-y-3">
              {completedGoals.map((goal, index) => (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-[rgba(255,255,255,0.04)] rounded-2xl p-4 border border-[rgba(255,255,255,0.06)] opacity-70"
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggleComplete(goal)}
                      className="mt-1 w-5 h-5 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 text-green-400" />
                    </button>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground line-through">{goal.title}</h3>
                    </div>
                  </div>
                </motion.div>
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
