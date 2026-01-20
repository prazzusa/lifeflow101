import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Target, Plus, Trophy, Flame, Calendar, TrendingUp,
  CheckCircle2, Circle, ChevronRight, Sparkles, X,
  Dumbbell, Apple, Brain, Heart, Briefcase, Star
} from "lucide-react";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { useGoals, CreateGoalInput } from "@/hooks/useGoals";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const categories = [
  { id: "fitness", label: "Fitness", icon: Dumbbell, color: "from-emerald-500 to-teal-500" },
  { id: "nutrition", label: "Nutrition", icon: Apple, color: "from-amber-500 to-orange-500" },
  { id: "mindfulness", label: "Mindfulness", icon: Brain, color: "from-violet-500 to-purple-500" },
  { id: "wellness", label: "Wellness", icon: Heart, color: "from-rose-500 to-pink-500" },
  { id: "productivity", label: "Productivity", icon: Briefcase, color: "from-blue-500 to-cyan-500" },
  { id: "personal", label: "Personal", icon: Star, color: "from-yellow-500 to-amber-500" },
];

const quickGoals = [
  { title: "Workout sessions", category: "fitness", unit: "sessions", defaultTarget: 4 },
  { title: "Drink water", category: "wellness", unit: "glasses", defaultTarget: 56 },
  { title: "Read books", category: "personal", unit: "pages", defaultTarget: 100 },
  { title: "Meditation", category: "mindfulness", unit: "minutes", defaultTarget: 60 },
  { title: "Healthy meals", category: "nutrition", unit: "meals", defaultTarget: 15 },
  { title: "Steps walked", category: "fitness", unit: "steps", defaultTarget: 50000 },
];

export default function GoalsPage() {
  const [activeTab, setActiveTab] = useState<"weekly" | "monthly">("weekly");
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [newGoal, setNewGoal] = useState<Partial<CreateGoalInput>>({
    goal_type: "weekly",
    category: "fitness",
    target_value: 1,
  });
  
  const { weeklyGoals, monthlyGoals, isLoading, createGoal, updateGoalProgress, deleteGoal } = useGoals();

  const triggerHaptic = async () => {
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style: ImpactStyle.Light });
    }
  };

  const activeGoals = activeTab === "weekly" ? weeklyGoals : monthlyGoals;

  const handleCreateGoal = async () => {
    if (!newGoal.title || !newGoal.target_value) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await createGoal({
        title: newGoal.title,
        description: newGoal.description,
        category: newGoal.category || "fitness",
        goal_type: activeTab,
        target_value: newGoal.target_value,
        unit: newGoal.unit,
      });
      triggerHaptic();
      toast.success("Goal created successfully!");
      setShowAddSheet(false);
      setNewGoal({ goal_type: activeTab, category: "fitness", target_value: 1 });
    } catch (error) {
      toast.error("Failed to create goal");
    }
  };

  const handleQuickAdd = async (quickGoal: typeof quickGoals[0]) => {
    try {
      await createGoal({
        title: quickGoal.title,
        category: quickGoal.category,
        goal_type: activeTab,
        target_value: activeTab === "weekly" ? quickGoal.defaultTarget : quickGoal.defaultTarget * 4,
        unit: quickGoal.unit,
      });
      triggerHaptic();
      toast.success(`"${quickGoal.title}" goal added!`);
      setShowAddSheet(false);
    } catch (error) {
      toast.error("Failed to add goal");
    }
  };

  const handleIncrementProgress = async (goalId: string, currentValue: number, increment: number = 1) => {
    try {
      await updateGoalProgress(goalId, currentValue + increment);
      triggerHaptic();
    } catch (error) {
      toast.error("Failed to update progress");
    }
  };

  const getCategoryConfig = (category: string) => {
    return categories.find(c => c.id === category) || categories[5];
  };

  const completedCount = activeGoals.filter(g => g.completed).length;
  const totalProgress = activeGoals.length > 0
    ? Math.round((activeGoals.reduce((sum, g) => sum + Math.min(g.current_value / g.target_value, 1), 0) / activeGoals.length) * 100)
    : 0;

  return (
    <MobileLayout>
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-[#6D5DF6]/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#6D5DF6]" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] bg-clip-text text-transparent">
              Goals
            </h1>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddSheet(true)}
            className="w-10 h-10 rounded-full bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center"
          >
            <Plus className="w-5 h-5 text-white" />
          </motion.button>
        </div>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Tab Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-1.5 flex gap-1"
        >
          {(["weekly", "monthly"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                triggerHaptic();
              }}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-300 ${
                activeTab === tab
                  ? "bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] text-white shadow-lg"
                  : "text-[#8B87A6] hover:text-foreground"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Calendar className="w-4 h-4" />
                {tab === "weekly" ? "This Week" : "This Month"}
              </div>
            </button>
          ))}
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-[rgba(109,93,246,0.15)] to-[rgba(79,139,255,0.1)] rounded-3xl p-5 border border-[rgba(109,93,246,0.2)]"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-foreground">
                {activeTab === "weekly" ? "Weekly" : "Monthly"} Progress
              </h3>
              <p className="text-sm text-[#8B87A6]">
                {completedCount} of {activeGoals.length} goals completed
              </p>
            </div>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center">
              <span className="text-xl font-bold text-white">{totalProgress}%</span>
            </div>
          </div>
          <Progress value={totalProgress} className="h-2 bg-[rgba(255,255,255,0.1)]" />
          
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="text-sm text-[#B8B3D6]">{completedCount} Done</span>
            </div>
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" />
              <span className="text-sm text-[#B8B3D6]">{activeGoals.length - completedCount} In Progress</span>
            </div>
          </div>
        </motion.div>

        {/* Goals List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-semibold text-[#B8B3D6]">Active Goals</h3>
            <TrendingUp className="w-4 h-4 text-[#8B87A6]" />
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 animate-pulse">
                  <div className="h-5 w-32 bg-[rgba(255,255,255,0.1)] rounded mb-2" />
                  <div className="h-3 w-full bg-[rgba(255,255,255,0.1)] rounded" />
                </div>
              ))}
            </div>
          ) : activeGoals.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[rgba(255,255,255,0.06)] rounded-3xl p-8 border border-[rgba(255,255,255,0.08)] text-center"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#6D5DF6]/20 to-[#4F8BFF]/20 flex items-center justify-center">
                <Target className="w-8 h-8 text-[#6D5DF6]" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No {activeTab} goals yet</h3>
              <p className="text-sm text-[#8B87A6] mb-4">
                Set your first goal and start tracking your progress!
              </p>
              <Button
                onClick={() => setShowAddSheet(true)}
                className="bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Goal
              </Button>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              {activeGoals.map((goal, index) => {
                const categoryConfig = getCategoryConfig(goal.category);
                const Icon = categoryConfig.icon;
                const progress = Math.min((goal.current_value / goal.target_value) * 100, 100);

                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)] relative overflow-hidden"
                  >
                    {/* Gradient accent */}
                    <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${categoryConfig.color}`} />
                    
                    <div className="flex items-start gap-3 pl-2">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${categoryConfig.color} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-foreground truncate">{goal.title}</h4>
                          {goal.completed && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm text-[#8B87A6] mb-3">
                          <span>{goal.current_value} / {goal.target_value} {goal.unit}</span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <Progress 
                            value={progress} 
                            className="flex-1 h-2 bg-[rgba(255,255,255,0.1)]"
                          />
                          <span className="text-xs font-semibold text-[#B8B3D6] w-10">
                            {Math.round(progress)}%
                          </span>
                        </div>
                      </div>

                      {!goal.completed && (
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleIncrementProgress(goal.id, goal.current_value)}
                          className="w-8 h-8 rounded-full bg-[rgba(109,93,246,0.2)] flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4 text-[#6D5DF6]" />
                        </motion.button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        <div className="h-24" />
      </MobileContent>

      {/* Add Goal Sheet */}
      <Sheet open={showAddSheet} onOpenChange={setShowAddSheet}>
        <SheetContent side="bottom" className="bg-[#1A1F2E] border-[rgba(255,255,255,0.08)] rounded-t-3xl max-h-[85vh] overflow-y-auto">
          <SheetHeader className="pb-4">
            <SheetTitle className="text-foreground flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#6D5DF6]" />
              Set New Goal
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-6">
            {/* Quick Add Section */}
            <div>
              <h4 className="text-sm font-semibold text-[#B8B3D6] mb-3">Quick Add</h4>
              <div className="grid grid-cols-2 gap-2">
                {quickGoals.map((qg) => {
                  const config = getCategoryConfig(qg.category);
                  const QIcon = config.icon;
                  return (
                    <motion.button
                      key={qg.title}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleQuickAdd(qg)}
                      className="flex items-center gap-2 p-3 bg-[rgba(255,255,255,0.06)] rounded-xl border border-[rgba(255,255,255,0.08)] hover:border-[#6D5DF6]/50 transition-colors text-left"
                    >
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center`}>
                        <QIcon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-medium text-foreground truncate">{qg.title}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[rgba(255,255,255,0.08)] pt-4">
              <h4 className="text-sm font-semibold text-[#B8B3D6] mb-3">Or Create Custom</h4>
              
              {/* Category Selection */}
              <div className="mb-4">
                <label className="text-xs text-[#8B87A6] mb-2 block">Category</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const CatIcon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setNewGoal(prev => ({ ...prev, category: cat.id }))}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-all ${
                          newGoal.category === cat.id
                            ? `bg-gradient-to-r ${cat.color} text-white`
                            : "bg-[rgba(255,255,255,0.06)] text-[#B8B3D6] border border-[rgba(255,255,255,0.08)]"
                        }`}
                      >
                        <CatIcon className="w-3 h-3" />
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Goal Title */}
              <div className="mb-4">
                <label className="text-xs text-[#8B87A6] mb-2 block">Goal Title</label>
                <Input
                  value={newGoal.title || ""}
                  onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Exercise 4 times"
                  className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground"
                />
              </div>

              {/* Target & Unit */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-xs text-[#8B87A6] mb-2 block">Target</label>
                  <Input
                    type="number"
                    value={newGoal.target_value || ""}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, target_value: Number(e.target.value) }))}
                    placeholder="e.g., 4"
                    className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#8B87A6] mb-2 block">Unit</label>
                  <Input
                    value={newGoal.unit || ""}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, unit: e.target.value }))}
                    placeholder="e.g., sessions"
                    className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground"
                  />
                </div>
              </div>

              <Button
                onClick={handleCreateGoal}
                className="w-full bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] text-white py-6"
              >
                <Target className="w-4 h-4 mr-2" />
                Create {activeTab === "weekly" ? "Weekly" : "Monthly"} Goal
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <BottomNav />
    </MobileLayout>
  );
}
