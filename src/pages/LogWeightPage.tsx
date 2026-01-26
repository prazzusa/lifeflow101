import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowLeft, Scale, TrendingUp, TrendingDown, Minus, Check, Target } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { toast } from "sonner";

export default function LogWeightPage() {
  const navigate = useNavigate();
  const [weight, setWeight] = useState(70);
  const [unit, setUnit] = useState<"kg" | "lbs">("kg");
  const [goalWeight, setGoalWeight] = useState(65);
  const [showSuccess, setShowSuccess] = useState(false);
  const [note, setNote] = useState("");
  const [lastLoggedWeight, setLastLoggedWeight] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Load user's weight data from database
  useEffect(() => {
    const loadWeightData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsLoading(false);
        return;
      }

      // Get user's profile for target weight
      const { data: profile } = await supabase
        .from("profiles")
        .select("current_weight_value, current_weight_unit, target_weight_value, target_weight_unit")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile) {
        if (profile.current_weight_value) {
          setWeight(profile.current_weight_value);
        }
        if (profile.current_weight_unit) {
          setUnit(profile.current_weight_unit as "kg" | "lbs");
        }
        if (profile.target_weight_value) {
          setGoalWeight(profile.target_weight_value);
        }
      }

      // Get last weight log
      const { data: logs } = await supabase
        .from("weight_logs")
        .select("weight_value, weight_unit")
        .eq("user_id", user.id)
        .order("log_date", { ascending: false })
        .limit(1);

      if (logs && logs.length > 0) {
        setLastLoggedWeight(logs[0].weight_value);
        if (logs[0].weight_unit) {
          setUnit(logs[0].weight_unit as "kg" | "lbs");
        }
      }

      setIsLoading(false);
    };

    loadWeightData();
  }, []);

  const weightDiff = lastLoggedWeight ? weight - lastLoggedWeight : 0;
  const toGoal = weight - goalWeight;

  const adjustWeight = (delta: number) => {
    setWeight(prev => Math.max(20, Math.min(300, parseFloat((prev + delta).toFixed(1)))));
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please sign in to log weight");
        setIsSaving(false);
        return;
      }

      // Insert weight log
      const { error: logError } = await supabase.from("weight_logs").insert({
        user_id: user.id,
        weight_value: weight,
        weight_unit: unit,
        log_date: format(new Date(), "yyyy-MM-dd"),
        notes: note.trim() || null,
      });

      if (logError) throw logError;

      // Update profile with current and target weight
      await supabase
        .from("profiles")
        .update({
          current_weight_value: weight,
          current_weight_unit: unit,
          target_weight_value: goalWeight,
          target_weight_unit: unit,
        })
        .eq("user_id", user.id);

      setShowSuccess(true);
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.error("Error saving weight:", error);
      toast.error("Failed to save weight. Please try again.");
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <MobileLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      {/* Header */}
      <div className="px-6 pt-4 pb-4 flex items-center gap-4 relative">
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-accent/20 to-transparent pointer-events-none" />
        <motion.button
          onClick={() => navigate(-1)}
          whileTap={{ scale: 0.95 }}
          className="w-11 h-11 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center backdrop-blur-sm z-10"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </motion.button>
        <h1 className="text-xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent z-10">
          Log Weight
        </h1>
      </div>

      <MobileContent className="space-y-6">
        {/* Weight Display */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-card/90 to-muted/50 rounded-3xl p-6 border border-border/30 shadow-lg"
        >
          <div className="flex items-center justify-center gap-6 mb-6">
            <motion.button
              onClick={() => adjustWeight(-0.5)}
              whileTap={{ scale: 0.9 }}
              className="w-14 h-14 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center text-2xl font-bold text-foreground hover:bg-muted transition-colors"
            >
              −
            </motion.button>
            
            <div className="text-center">
              <motion.div
                key={weight}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                className="text-5xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent"
              >
                {weight.toFixed(1)}
              </motion.div>
              <p className="text-muted-foreground mt-1">{unit}</p>
            </div>
            
            <motion.button
              onClick={() => adjustWeight(0.5)}
              whileTap={{ scale: 0.9 }}
              className="w-14 h-14 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center text-2xl font-bold text-foreground hover:bg-muted transition-colors"
            >
              +
            </motion.button>
          </div>

          {/* Unit Toggle */}
          <div className="flex justify-center gap-2">
            {(["kg", "lbs"] as const).map((u) => (
              <motion.button
                key={u}
                onClick={() => setUnit(u)}
                whileTap={{ scale: 0.95 }}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  unit === u
                    ? "bg-gradient-to-r from-accent to-primary text-white"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                {u}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          {/* Change from last */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-muted/50 rounded-2xl p-4 border border-border/30"
          >
            <div className="flex items-center gap-2 mb-2">
              {weightDiff < 0 ? (
                <TrendingDown className="w-5 h-5 text-success" />
              ) : weightDiff > 0 ? (
                <TrendingUp className="w-5 h-5 text-warning" />
              ) : (
                <Minus className="w-5 h-5 text-muted-foreground" />
              )}
              <span className="text-xs text-muted-foreground">vs. Last</span>
            </div>
            <p className={`text-lg font-bold ${
              weightDiff < 0 ? 'text-success' : weightDiff > 0 ? 'text-warning' : 'text-foreground'
            }`}>
              {weightDiff > 0 ? '+' : ''}{weightDiff.toFixed(1)} {unit}
            </p>
          </motion.div>

          {/* To Goal */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-muted/50 rounded-2xl p-4 border border-border/30"
          >
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-primary" />
              <span className="text-xs text-muted-foreground">To Goal</span>
            </div>
            <p className={`text-lg font-bold ${
              toGoal <= 0 ? 'text-success' : 'text-primary'
            }`}>
              {toGoal > 0 ? '' : ''}{toGoal.toFixed(1)} {unit}
            </p>
          </motion.div>
        </div>

        {/* Goal Weight Setting */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-muted/50 rounded-2xl p-4 border border-border/30"
        >
          <label className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" />
            Goal Weight
          </label>
          <div className="flex items-center gap-4">
            <motion.button
              onClick={() => setGoalWeight(prev => Math.max(20, prev - 0.5))}
              whileTap={{ scale: 0.9 }}
              className="w-10 h-10 rounded-full bg-card border border-border/50 flex items-center justify-center text-lg font-bold text-foreground"
            >
              −
            </motion.button>
            <div className="flex-1 text-center">
              <span className="text-2xl font-bold text-foreground">{goalWeight.toFixed(1)}</span>
              <span className="text-muted-foreground ml-1">{unit}</span>
            </div>
            <motion.button
              onClick={() => setGoalWeight(prev => Math.min(300, prev + 0.5))}
              whileTap={{ scale: 0.9 }}
              className="w-10 h-10 rounded-full bg-card border border-border/50 flex items-center justify-center text-lg font-bold text-foreground"
            >
              +
            </motion.button>
          </div>
        </motion.div>

        {/* Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <label className="text-sm font-semibold text-foreground mb-2 block">Note (optional)</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="How are you feeling today?"
            rows={2}
            className="w-full px-4 py-3 rounded-2xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all resize-none"
          />
        </motion.div>

        {/* Save Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onClick={handleSave}
          disabled={isSaving}
          whileTap={{ scale: 0.98 }}
          className="w-full py-4 rounded-2xl text-base font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-accent to-primary text-white shadow-lg shadow-accent/30 disabled:opacity-50"
        >
          <Scale className="w-5 h-5" />
          {isSaving ? "Saving..." : "Save Weight"}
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
              className="bg-accent/20 border border-accent/50 rounded-3xl p-8 flex flex-col items-center gap-4 mx-6"
            >
              <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center">
                <Check className="w-8 h-8 text-white" />
              </div>
              <p className="text-lg font-semibold text-foreground">Weight logged!</p>
              <p className="text-sm text-muted-foreground text-center">Keep tracking your progress.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileLayout>
  );
}
