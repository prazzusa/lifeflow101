import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Activity, Clock, Flame, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { format, addDays, subDays, isSameDay } from "date-fns";

const cardioExercises = ["Running", "Walking", "Cycling", "Swimming", "Jump Rope", "Elliptical", "Rowing", "Hiking"];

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
  const [calories, setCalories] = useState(200);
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
          <h1 className="text-xl font-semibold text-foreground">Log Cardio</h1>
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
                      ? "bg-[hsl(225,100%,65%)] text-white shadow-lg"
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

        {/* Exercise Type Card */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowExercisePicker(true)}
          className="w-full mb-4 p-4 rounded-2xl bg-white shadow-sm border-l-4 border-[hsl(225,100%,65%)]"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[hsl(225,100%,65%)]/10 flex items-center justify-center">
              <Activity className="w-6 h-6 text-[hsl(225,100%,65%)]" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm text-muted-foreground">Exercise Type</p>
              <p className="text-lg font-semibold text-foreground">{selectedExercise}</p>
            </div>
          </div>
        </motion.button>

        {/* Duration Card */}
        <div className="w-full mb-4 p-4 rounded-2xl bg-white shadow-sm border-l-4 border-[hsl(174,84%,50%)]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[hsl(174,84%,50%)]/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-[hsl(174,84%,50%)]" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Duration</p>
              <div className="flex items-center gap-3 mt-1">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setDuration(Math.max(5, duration - 5))}
                  className="w-9 h-9 rounded-full bg-[hsl(174,84%,50%)]/10 text-[hsl(174,84%,50%)] font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[60px] text-center">
                  {duration} min
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setDuration(duration + 5)}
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
                  onClick={() => setCalories(Math.max(0, calories - 25))}
                  className="w-9 h-9 rounded-full bg-[hsl(43,96%,51%)]/10 text-[hsl(43,96%,51%)] font-bold text-lg"
                >
                  −
                </motion.button>
                <span className="text-xl font-semibold text-foreground min-w-[60px] text-center">
                  {calories} cal
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCalories(calories + 25)}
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
          className="fixed bottom-6 left-5 right-5 py-4 rounded-2xl bg-gradient-to-r from-[hsl(225,100%,65%)] to-[hsl(217,91%,68%)] text-white font-semibold text-base shadow-lg"
        >
          Save Cardio Workout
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
                  {cardioExercises.map((exercise) => (
                    <motion.button
                      key={exercise}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setSelectedExercise(exercise);
                        setShowExercisePicker(false);
                      }}
                      className={`w-full p-4 rounded-xl text-left transition-colors ${
                        selectedExercise === exercise
                          ? "bg-[hsl(225,100%,65%)]/10 text-[hsl(225,100%,65%)] font-medium"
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
