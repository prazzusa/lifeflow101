import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Dumbbell, RotateCcw, Hash, Weight, Flame, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { format, addDays, subDays, isSameDay } from "date-fns";

const strengthExercises = [
  "Bench Press", "Squat", "Deadlift", "Shoulder Press", "Bicep Curl",
  "Tricep Extension", "Lat Pulldown", "Leg Press", "Lunges", "Plank"
];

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
  const [calories, setCalories] = useState(120);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const weekDates = generateWeekDates();

  const handleSave = () => {
    setShowSuccess(true);
    setTimeout(() => {
      navigate("/fitness");
    }, 1500);
  };

  return (
    <MobileLayout>
      <div className="bg-gradient-to-b from-[hsl(226,100%,97%)] to-[hsl(210,40%,98%)]">
        <div className="flex items-center gap-3 px-4 py-3 pt-safe-top">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center shadow-sm"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </motion.button>
          <h1 className="text-xl font-semibold text-foreground">Log Strength</h1>
        </div>
      </div>

      <MobileContent className="bg-gradient-to-b from-[hsl(226,100%,97%)] to-[hsl(210,40%,98%)] px-5 pt-4 pb-24">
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
                      ? "bg-[hsl(258,90%,66%)] text-white shadow-lg"
                      : "bg-white/60 text-muted-foreground"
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
          className="w-full mb-4 p-4 rounded-2xl bg-white shadow-sm border-l-4 border-[hsl(258,90%,66%)]"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[hsl(258,90%,66%)]/10 flex items-center justify-center">
              <Dumbbell className="w-6 h-6 text-[hsl(258,90%,66%)]" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm text-muted-foreground">Exercise</p>
              <p className="text-lg font-semibold text-foreground">{selectedExercise}</p>
            </div>
          </div>
        </motion.button>

        {/* Sets Card */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-white shadow-sm border-l-4 border-[hsl(258,90%,66%)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[hsl(258,90%,66%)]/10 flex items-center justify-center">
              <RotateCcw className="w-6 h-6 text-[hsl(258,90%,66%)]" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Sets</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSets(Math.max(1, sets - 1))}
                  className="w-9 h-9 rounded-full bg-[hsl(258,90%,66%)]/10 text-[hsl(258,90%,66%)] font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[40px] text-center">
                  {sets}
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSets(sets + 1)}
                  className="w-9 h-9 rounded-full bg-[hsl(258,90%,66%)]/10 text-[hsl(258,90%,66%)] font-bold text-lg"
                >
                  +
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Reps Card */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-white shadow-sm border-l-4 border-[hsl(225,100%,65%)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[hsl(225,100%,65%)]/10 flex items-center justify-center">
              <Hash className="w-6 h-6 text-[hsl(225,100%,65%)]" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Reps per Set</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setReps(Math.max(1, reps - 1))}
                  className="w-9 h-9 rounded-full bg-[hsl(225,100%,65%)]/10 text-[hsl(225,100%,65%)] font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[40px] text-center">
                  {reps}
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setReps(reps + 1)}
                  className="w-9 h-9 rounded-full bg-[hsl(225,100%,65%)]/10 text-[hsl(225,100%,65%)] font-bold text-lg"
                >
                  +
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Weight Card */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-white shadow-sm border-l-4 border-[hsl(174,84%,50%)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[hsl(174,84%,50%)]/10 flex items-center justify-center">
              <Weight className="w-6 h-6 text-[hsl(174,84%,50%)]" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Weight per Set</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setWeight(Math.max(0, weight - 5))}
                  className="w-9 h-9 rounded-full bg-[hsl(174,84%,50%)]/10 text-[hsl(174,84%,50%)] font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[60px] text-center">
                  {weight} lbs
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setWeight(weight + 5)}
                  className="w-9 h-9 rounded-full bg-[hsl(174,84%,50%)]/10 text-[hsl(174,84%,50%)] font-bold text-lg"
                >
                  +
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Calories Card */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-white shadow-sm border-l-4 border-[hsl(43,96%,51%)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[hsl(43,96%,51%)]/10 flex items-center justify-center">
              <Flame className="w-6 h-6 text-[hsl(43,96%,51%)]" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Calories (optional)</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCalories(Math.max(0, calories - 10))}
                  className="w-9 h-9 rounded-full bg-[hsl(43,96%,51%)]/10 text-[hsl(43,96%,51%)] font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[60px] text-center">
                  {calories} cal
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCalories(calories + 10)}
                  className="w-9 h-9 rounded-full bg-[hsl(43,96%,51%)]/10 text-[hsl(43,96%,51%)] font-bold text-lg"
                >
                  +
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          className="fixed bottom-6 left-5 right-5 py-4 rounded-2xl bg-gradient-to-r from-[hsl(258,90%,66%)] to-[hsl(258,82%,73%)] text-white font-semibold text-base shadow-lg"
        >
          Save Strength Workout
        </motion.button>

        {/* Exercise Picker Modal */}
        <AnimatePresence>
          {showExercisePicker && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 flex items-end"
              onClick={() => setShowExercisePicker(false)}
            >
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-white rounded-t-3xl p-5 max-h-[60vh] overflow-y-auto"
              >
                <div className="flex justify-center mb-4">
                  <div className="w-10 h-1 rounded-full bg-muted" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-4">Select Exercise</h3>
                <div className="space-y-2">
                  {strengthExercises.map((exercise) => (
                    <motion.button
                      key={exercise}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setSelectedExercise(exercise);
                        setShowExercisePicker(false);
                      }}
                      className={`w-full p-4 rounded-xl text-left transition-colors ${
                        selectedExercise === exercise
                          ? "bg-[hsl(258,90%,66%)]/10 text-[hsl(258,90%,66%)] font-medium"
                          : "bg-muted/50 text-foreground"
                      }`}
                    >
                      {exercise}
                    </motion.button>
                  ))}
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
              className="fixed inset-0 z-50 flex items-center justify-center p-8"
            >
              <div className="bg-[hsl(152,76%,96%)] rounded-3xl p-8 shadow-xl text-center">
                <div className="w-16 h-16 rounded-full bg-[hsl(142,71%,45%)]/20 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-[hsl(142,71%,45%)]" />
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
