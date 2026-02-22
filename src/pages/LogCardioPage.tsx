import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Activity, Clock, Flame, Check, Search, X, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { format, addDays, subDays, isSameDay } from "date-fns";
import { supabase } from "@/integrations/supabase/client";

const cardioExercises = [
  "Running", "Walking", "Cycling", "Swimming", "Jump Rope", "Elliptical", "Rowing", "Hiking",
  "Stair Climbing", "Dancing", "Kickboxing", "Aerobics", "Skating", "Skiing", "Tennis",
  "Basketball", "Soccer", "Badminton", "Boxing", "Martial Arts", "Yoga", "Pilates",
  "HIIT", "Treadmill", "Stationary Bike", "Zumba",
];

// Calories burned per minute (approximate) for each exercise at moderate intensity
const caloriesPerMinute: Record<string, number> = {
  "Running": 11, "Walking": 4.5, "Cycling": 8, "Swimming": 10, "Jump Rope": 12,
  "Elliptical": 8, "Rowing": 9, "Hiking": 7, "Stair Climbing": 9, "Dancing": 6,
  "Kickboxing": 10, "Aerobics": 7, "Skating": 7, "Skiing": 8, "Tennis": 8,
  "Basketball": 8, "Soccer": 9, "Badminton": 6, "Boxing": 10, "Martial Arts": 9,
  "Yoga": 3, "Pilates": 4, "HIIT": 12, "Treadmill": 10, "Stationary Bike": 7, "Zumba": 8,
};

const generateWeekDates = () => {
  const today = new Date();
  const dates = [];
  for (let i = -3; i <= 3; i++) {
    dates.push(i < 0 ? subDays(today, Math.abs(i)) : addDays(today, i));
  }
  return dates;
};

export default function LogCardioPage() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedExercise, setSelectedExercise] = useState("Running");
  const [duration, setDuration] = useState(30);
  const [caloriesManualOffset, setCaloriesManualOffset] = useState(0);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [customExercise, setCustomExercise] = useState("");
  const [showCreateExercise, setShowCreateExercise] = useState(false);

  const weekDates = generateWeekDates();

  // Auto-calculate calories
  const autoCalories = useMemo(() => {
    const rate = caloriesPerMinute[selectedExercise] || 6;
    return Math.round(rate * duration);
  }, [selectedExercise, duration]);

  const calories = Math.max(0, autoCalories + caloriesManualOffset);

  // Reset offset when exercise or duration changes
  const handleExerciseSelect = (exercise: string) => {
    setSelectedExercise(exercise);
    setCaloriesManualOffset(0);
    setShowExercisePicker(false);
    setSearchQuery("");
    setShowCreateExercise(false);
    setCustomExercise("");
  };

  const handleDurationChange = (newDuration: number) => {
    setDuration(newDuration);
    setCaloriesManualOffset(0);
  };

  const filteredExercises = cardioExercises.filter(e =>
    e.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateExercise = () => {
    if (customExercise.trim()) {
      handleExerciseSelect(customExercise.trim());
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
        workout_type: 'cardio',
        exercise_name: selectedExercise,
        duration_minutes: duration,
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
          <h1 className="text-xl font-semibold text-foreground">Log Cardio</h1>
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
                      ? "bg-gradient-to-br from-primary to-secondary text-white shadow-lg"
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

        {/* Exercise Type Card */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowExercisePicker(true)}
          className="w-full mb-4 p-4 rounded-2xl bg-card border border-border/50 border-l-4 border-l-primary"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm text-muted-foreground">Exercise Type</p>
              <p className="text-lg font-semibold text-foreground">{selectedExercise}</p>
            </div>
          </div>
        </motion.button>

        {/* Duration Card */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-card border border-border/50 border-l-4 border-l-secondary">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center">
              <Clock className="w-6 h-6 text-secondary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Duration</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleDurationChange(Math.max(5, duration - 5))}
                  className="w-9 h-9 rounded-full bg-secondary/20 text-secondary font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[60px] text-center">
                  {duration} min
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleDurationChange(duration + 5)}
                  className="w-9 h-9 rounded-full bg-secondary/20 text-secondary font-bold text-lg"
                >
                  +
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Calories Card - Auto-calculated with adjustment */}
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
                  onClick={() => setCaloriesManualOffset(caloriesManualOffset - 25)}
                  className="w-9 h-9 rounded-full bg-warning/20 text-warning font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[60px] text-center">
                  {calories} cal
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCaloriesManualOffset(caloriesManualOffset + 25)}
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
          className="fixed bottom-6 left-5 right-5 py-4 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-base shadow-lg disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Cardio Workout"}
        </motion.button>

        {/* Exercise Picker Modal with Search */}
        <AnimatePresence>
          {showExercisePicker && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end"
              onClick={() => { setShowExercisePicker(false); setSearchQuery(""); setShowCreateExercise(false); }}
            >
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-card rounded-t-3xl p-5 max-h-[70vh] flex flex-col border-t border-border/50"
              >
                <div className="flex justify-center mb-4">
                  <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
                </div>

                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground">Select Exercise</h3>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setShowExercisePicker(false); setSearchQuery(""); }}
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
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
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

                {/* Create Custom / Other Exercise */}
                {!showCreateExercise && (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowCreateExercise(true)}
                    className="w-full mb-4 py-3 px-4 rounded-xl bg-gradient-to-r from-primary/20 to-secondary/20 border-2 border-dashed border-primary/50 text-primary font-semibold flex items-center justify-center gap-2 hover:from-primary/30 hover:to-secondary/30 transition-all"
                  >
                    <Plus className="w-5 h-5" />
                    Other / Custom Exercise
                  </motion.button>
                )}

                <AnimatePresence>
                  {showCreateExercise && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-4 p-4 rounded-xl bg-muted/30 border border-border/50"
                    >
                      <label className="text-sm font-semibold text-foreground mb-2 block">Exercise Name</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={customExercise}
                          onChange={(e) => setCustomExercise(e.target.value)}
                          placeholder="e.g. Rock Climbing"
                          className="flex-1 px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          autoFocus
                        />
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={handleCreateExercise}
                          disabled={!customExercise.trim()}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold disabled:opacity-50"
                        >
                          Add
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Exercise List */}
                <div className="space-y-2 overflow-y-auto flex-1">
                  {filteredExercises.map((exercise) => (
                    <motion.button
                      key={exercise}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleExerciseSelect(exercise)}
                      className={`w-full p-4 rounded-xl text-left transition-colors ${
                        selectedExercise === exercise
                          ? "bg-primary/20 text-primary font-medium border border-primary/50"
                          : "bg-muted/50 text-foreground border border-border/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{exercise}</span>
                        <span className="text-xs text-muted-foreground">
                          ~{caloriesPerMinute[exercise] || 6} cal/min
                        </span>
                      </div>
                    </motion.button>
                  ))}
                  {filteredExercises.length === 0 && (
                    <p className="text-center text-muted-foreground py-4 text-sm">
                      No exercises found. Try "Other / Custom Exercise" above.
                    </p>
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
