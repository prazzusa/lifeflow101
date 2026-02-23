import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Dumbbell, RotateCcw, Hash, Weight, Flame, Check, Search, X, Plus, Filter } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { format, addDays, subDays, isSameDay } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { getExerciseNames, searchExercises, getStrengthExercises, getMuscleGroupsForExercises, type Exercise } from "@/lib/exerciseDatabase";

// Get all strength exercise names from database (200+ exercises)
const defaultStrengthExercises = getExerciseNames("strength");
const strengthExerciseData = getStrengthExercises();
const availableMuscleGroups = getMuscleGroupsForExercises(strengthExerciseData);

const generateWeekDates = () => {
  const today = new Date();
  const dates = [];
  for (let i = -3; i <= 3; i++) {
    dates.push(i < 0 ? subDays(today, Math.abs(i)) : addDays(today, i));
  }
  return dates;
};

export default function LogStrengthPage() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedExercise, setSelectedExercise] = useState("Bench Press");
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);
  const [weight, setWeight] = useState(45);
  const [caloriesManualOffset, setCaloriesManualOffset] = useState(0);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateExercise, setShowCreateExercise] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [customExercises, setCustomExercises] = useState<string[]>(() => {
    const saved = localStorage.getItem("goals360_custom_exercises");
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState<string | null>(null);

  // Combine default and custom exercises
  const allExercises = [...new Set([...defaultStrengthExercises, ...customExercises])].sort();

  // Filter exercises based on search and muscle group
  const filteredExercises = useMemo(() => {
    if (selectedMuscleGroup || searchQuery.trim()) {
      const dbResults = searchExercises(searchQuery, {
        type: "strength",
        muscleGroup: selectedMuscleGroup || undefined,
      }).map(e => e.name);
      // Also include matching custom exercises
      const matchingCustom = customExercises.filter(e =>
        e.toLowerCase().includes(searchQuery.toLowerCase())
      );
      return [...new Set([...dbResults, ...matchingCustom])].sort();
    }
    return allExercises;
  }, [searchQuery, selectedMuscleGroup, allExercises, customExercises]);

  const weekDates = generateWeekDates();

  // Auto-calculate estimated calories for strength training
  // Formula: ~0.05 cal per lb per rep across all sets (rough estimate)
  const autoCalories = useMemo(() => {
    const calPerRep = weight > 0 ? 0.05 * weight : 3;
    return Math.round(sets * reps * calPerRep);
  }, [sets, reps, weight]);

  const calories = Math.max(0, autoCalories + caloriesManualOffset);

  // Load saved custom exercises on mount
  useEffect(() => {
    const saved = localStorage.getItem("goals360_custom_exercises");
    if (saved) {
      setCustomExercises(JSON.parse(saved));
    }
  }, []);

  const handleCreateExercise = () => {
    if (newExerciseName.trim() && !allExercises.includes(newExerciseName.trim())) {
      const updated = [...customExercises, newExerciseName.trim()];
      setCustomExercises(updated);
      localStorage.setItem("goals360_custom_exercises", JSON.stringify(updated));
      setSelectedExercise(newExerciseName.trim());
      setNewExerciseName("");
      setShowCreateExercise(false);
      setShowExercisePicker(false);
    }
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) throw new Error("No active session; please sign in again.");

      const { error } = await supabase.from('workouts').insert({
        user_id: user.id,
        workout_type: 'strength',
        exercise_name: selectedExercise,
        sets: sets,
        reps: reps,
        weight_value: weight,
        weight_unit: 'lbs',
        calories: calories > 0 ? calories : null,
        workout_date: format(selectedDate, 'yyyy-MM-dd'),
      });

      if (error) throw error;

      setShowSuccess(true);
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.error('Error saving workout:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <MobileLayout>
      {/* Dark Header */}
      <div className="bg-gradient-to-b from-card to-background">
        <div className="flex items-center gap-3 px-4 py-3 pt-safe-top">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center border border-border/50"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </motion.button>
          <h1 className="text-xl font-semibold text-foreground">Log Strength</h1>
        </div>
      </div>

      <MobileContent className="px-5 pt-4 pb-24">
        {/* Date Picker */}
        <div className="mb-6">
          <p className="text-sm text-muted-foreground mb-3">Select Date</p>
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            {weekDates.map((date) => {
              const isSelected = isSameDay(date, selectedDate);
              return (
                <motion.button
                  key={date.toISOString()}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedDate(date)}
                  className={`flex flex-col items-center min-w-[52px] py-2 px-3 rounded-2xl transition-all duration-200 ${
                    isSelected
                      ? "bg-gradient-to-br from-accent to-primary text-white shadow-lg"
                      : "bg-muted/50 text-muted-foreground border border-border/50"
                  }`}
                >
                  <span className="text-xs font-medium">{format(date, "EEE")}</span>
                  <span className={`text-lg font-semibold ${isSelected ? "text-white" : "text-foreground"}`}>
                    {format(date, "d")}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Exercise Name Card */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowExercisePicker(true)}
          className="w-full mb-4 p-4 rounded-2xl bg-card border border-border/50 border-l-4 border-l-accent"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
              <Dumbbell className="w-6 h-6 text-accent" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm text-muted-foreground">Exercise</p>
              <p className="text-lg font-semibold text-foreground">{selectedExercise}</p>
            </div>
          </div>
        </motion.button>

        {/* Sets Card */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-card border border-border/50 border-l-4 border-l-accent">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
              <RotateCcw className="w-6 h-6 text-accent" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Sets</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSets(Math.max(1, sets - 1))}
                  className="w-9 h-9 rounded-full bg-accent/20 text-accent font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[40px] text-center">
                  {sets}
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSets(sets + 1)}
                  className="w-9 h-9 rounded-full bg-accent/20 text-accent font-bold text-lg"
                >
                  +
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Reps Card */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-card border border-border/50 border-l-4 border-l-primary">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Hash className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Reps per Set</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setReps(Math.max(1, reps - 1))}
                  className="w-9 h-9 rounded-full bg-primary/20 text-primary font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[40px] text-center">
                  {reps}
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setReps(reps + 1)}
                  className="w-9 h-9 rounded-full bg-primary/20 text-primary font-bold text-lg"
                >
                  +
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Weight Card */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-card border border-border/50 border-l-4 border-l-secondary">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
              <Weight className="w-6 h-6 text-secondary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Weight per Set</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setWeight(Math.max(0, weight - 5))}
                  className="w-9 h-9 rounded-full bg-secondary/20 text-secondary font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[60px] text-center">
                  {weight} lbs
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setWeight(weight + 5)}
                  className="w-9 h-9 rounded-full bg-secondary/20 text-secondary font-bold text-lg"
                >
                  +
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Calories Card - Auto-calculated */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-card border border-border/50 border-l-4 border-l-warning">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-warning/20 flex items-center justify-center">
              <Flame className="w-6 h-6 text-warning" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Estimated Calories</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCaloriesManualOffset(caloriesManualOffset - 10)}
                  className="w-9 h-9 rounded-full bg-warning/20 text-warning font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[60px] text-center">
                  {calories} cal
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCaloriesManualOffset(caloriesManualOffset + 10)}
                  className="w-9 h-9 rounded-full bg-warning/20 text-warning font-bold text-lg"
                >
                  +
                </motion.button>
              </div>
              <p className="text-xs text-muted-foreground/60 mt-1">Auto-estimated • adjust with +/−</p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          disabled={isSaving}
          className="fixed bottom-6 left-5 right-5 py-4 rounded-2xl bg-gradient-to-r from-accent to-primary text-white font-semibold text-base shadow-lg disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Strength Workout"}
        </motion.button>

        {/* Exercise Picker Modal */}
        <AnimatePresence>
          {showExercisePicker && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end"
              onClick={() => {
                setShowExercisePicker(false);
                setSearchQuery("");
                setShowCreateExercise(false);
                setNewExerciseName("");
                setSelectedMuscleGroup(null);
              }}
            >
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-card rounded-t-3xl p-5 max-h-[70vh] overflow-y-auto border-t border-border/50 flex flex-col"
              >
                <div className="flex justify-center mb-4">
                  <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground">Select Exercise</h3>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setShowExercisePicker(false);
                      setSearchQuery("");
                      setShowCreateExercise(false);
                      setNewExerciseName("");
                      setSelectedMuscleGroup(null);
                    }}
                    className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center"
                  >
                    <X className="w-4 h-4 text-foreground" />
                  </motion.button>
                </div>

                {/* Search Bar */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search exercises..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
                    autoFocus
                  />
                  {searchQuery && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-muted flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5 text-muted-foreground" />
                    </motion.button>
                  )}
                </div>

                {/* Muscle Group Filter */}
                <div className="flex gap-2 overflow-x-auto pb-3 mb-3 -mx-1 px-1 scrollbar-hide">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedMuscleGroup(null)}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      !selectedMuscleGroup
                        ? "bg-accent text-white"
                        : "bg-muted/50 text-muted-foreground border border-border/50"
                    }`}
                  >
                    All
                  </motion.button>
                  {availableMuscleGroups.map((group) => (
                    <motion.button
                      key={group}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedMuscleGroup(selectedMuscleGroup === group ? null : group)}
                      className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${
                        selectedMuscleGroup === group
                          ? "bg-accent text-white"
                          : "bg-muted/50 text-muted-foreground border border-border/50"
                      }`}
                    >
                      {group}
                    </motion.button>
                  ))}
                </div>

                {!showCreateExercise && (
                  <motion.button
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowCreateExercise(true)}
                    className="w-full mb-4 py-3 px-4 rounded-xl bg-gradient-to-r from-accent/20 to-primary/20 border-2 border-dashed border-accent/50 text-accent font-semibold flex items-center justify-center gap-2 hover:from-accent/30 hover:to-primary/30 transition-all"
                  >
                    <Plus className="w-5 h-5" />
                    Create New Exercise
                  </motion.button>
                )}

                {/* Create Exercise Form */}
                <AnimatePresence>
                  {showCreateExercise && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-4 p-4 rounded-xl bg-muted/30 border border-border/50"
                    >
                      <label className="text-sm font-semibold text-foreground mb-2 block">
                        Exercise Name
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newExerciseName}
                          onChange={(e) => setNewExerciseName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleCreateExercise();
                            }
                          }}
                          placeholder="e.g., Custom Bench Press"
                          className="flex-1 px-4 py-2 rounded-xl bg-background border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50"
                          autoFocus
                        />
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleCreateExercise}
                          disabled={!newExerciseName.trim() || allExercises.includes(newExerciseName.trim())}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-accent to-primary text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Add
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setShowCreateExercise(false);
                            setNewExerciseName("");
                          }}
                          className="px-4 py-2 rounded-xl bg-muted/50 text-foreground"
                        >
                          Cancel
                        </motion.button>
                      </div>
                      {allExercises.includes(newExerciseName.trim()) && newExerciseName.trim() && (
                        <p className="text-xs text-destructive mt-2">This exercise already exists</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Exercise List */}
                <div className="space-y-2 flex-1 overflow-y-auto">
                  {filteredExercises.length === 0 ? (
                    <div className="text-center py-8">
                      <Dumbbell className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                      <p className="text-muted-foreground">No exercises found</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {searchQuery ? "Try a different search term" : "Create a new exercise above"}
                      </p>
                    </div>
                  ) : (
                    filteredExercises.map((exercise) => {
                      const isCustom = customExercises.includes(exercise);
                      return (
                        <motion.button
                          key={exercise}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setSelectedExercise(exercise);
                            setShowExercisePicker(false);
                            setSearchQuery("");
                            setShowCreateExercise(false);
                            setNewExerciseName("");
                            setSelectedMuscleGroup(null);
                          }}
                          className={`w-full p-4 rounded-xl text-left transition-colors flex items-center justify-between ${
                            selectedExercise === exercise
                              ? "bg-accent/20 text-accent font-medium border border-accent/50"
                              : "bg-muted/50 text-foreground border border-border/50 hover:bg-muted/70"
                          }`}
                        >
                          <span>{exercise}</span>
                          {isCustom && (
                            <span className="text-xs px-2 py-1 rounded-full bg-accent/20 text-accent">
                              Custom
                            </span>
                          )}
                        </motion.button>
                      );
                    })
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success Confirmation */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-background/80 backdrop-blur-sm"
            >
              <div className="bg-card rounded-3xl p-8 shadow-xl text-center border border-border/50">
                <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-success" />
                </div>
                <p className="text-lg font-semibold text-foreground">Workout logged</p>
                <p className="text-muted-foreground mt-1">Nice work showing up.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </MobileContent>
    </MobileLayout>
  );
}
