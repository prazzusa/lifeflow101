import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowLeft, Wine, TrendingUp, Calendar, BarChart3, Check, Info, AlertTriangle, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { format, subDays, startOfWeek, endOfWeek, differenceInHours } from "date-fns";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/integrations/supabase/client";
import { getUserScopedItem, setUserScopedItem } from "@/lib/userStorage";
import { toast } from "sonner";

interface AlcoholEntry {
  id: string;
  date: string;
  drinks: number;
  type: string;
  note?: string;
  timestamp?: string; // When the drink was consumed
}

const drinkTypes = [
  { id: "beer", label: "Beer", standardDrinks: 1, emoji: "🍺" },
  { id: "wine", label: "Wine", standardDrinks: 1, emoji: "🍷" },
  { id: "spirits", label: "Spirits", standardDrinks: 1, emoji: "🥃" },
  { id: "cocktail", label: "Cocktail", standardDrinks: 1.5, emoji: "🍸" },
];

// BAC Calculation using Widmark Formula
// BAC = (Alcohol in grams / (Weight in grams × r)) - (β × Time in hours)
// r = 0.68 for men, 0.55 for women
// β = 0.15 g/L per hour (elimination rate)
// Standard drink = 14g pure alcohol (US standard)

function calculateBAC(
  totalDrinks: number,
  weightKg: number,
  gender: "male" | "female",
  hoursSinceFirstDrink: number
): number {
  if (weightKg <= 0 || totalDrinks <= 0) return 0;

  const alcoholGrams = totalDrinks * 14; // 14g per standard drink
  const weightGrams = weightKg * 1000;
  const r = gender === "male" ? 0.68 : 0.55; // Widmark constant
  const beta = 0.15; // Elimination rate (g/L per hour)

  // Calculate BAC
  const bac = (alcoholGrams / (weightGrams * r)) - (beta * hoursSinceFirstDrink);
  
  // BAC cannot be negative
  return Math.max(0, bac);
}

function getBACStatus(bac: number): { level: string; color: string; message: string } {
  if (bac === 0) {
    return { level: "Sober", color: "text-success", message: "No alcohol detected" };
  } else if (bac < 0.05) {
    return { level: "Low", color: "text-success", message: "Minimal impairment" };
  } else if (bac < 0.08) {
    return { level: "Moderate", color: "text-warning", message: "Some impairment" };
  } else if (bac < 0.15) {
    return { level: "High", color: "text-destructive", message: "Significant impairment" };
  } else {
    return { level: "Very High", color: "text-destructive", message: "Severe impairment - Do not drive" };
  }
}

function calculateTimeUntilSober(bac: number): number {
  if (bac <= 0) return 0;
  const beta = 0.15; // g/L per hour
  return Math.ceil(bac / beta); // Hours until BAC reaches 0
}

export default function AlcoholTrackerPage() {
  const navigate = useNavigate();
  const { profile } = useUserProfile();
  const [userId, setUserId] = useState<string | null>(null);
  const [drinks, setDrinks] = useState(1);
  const [selectedType, setSelectedType] = useState("beer");
  const [note, setNote] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [viewMode, setViewMode] = useState<"log" | "report">("log");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [weight, setWeight] = useState<number | null>(null);
  const [entries, setEntries] = useState<AlcoholEntry[]>([]);

  useEffect(() => {
    const loadUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const savedGender = getUserScopedItem("goals360_alcohol_gender", user.id);
      if (savedGender === "male" || savedGender === "female") {
        setGender(savedGender);
      }

      const savedEntries = getUserScopedItem("goals360_alcohol_logs", user.id);
      if (savedEntries) {
        setEntries(JSON.parse(savedEntries));
      }
    };

    loadUser();
  }, []);

  // Get weight from profile or localStorage
  useEffect(() => {
    if (profile.currentWeightValue && profile.currentWeightUnit) {
      let weightKg = profile.currentWeightValue;
      if (profile.currentWeightUnit === "lbs" || profile.currentWeightUnit === "lb") {
        weightKg = weightKg * 0.453592; // Convert lbs to kg
      }
      setWeight(weightKg);
    } else {
      // Try to get from localStorage weight logs
      if (userId) {
        const weightLogs = JSON.parse(getUserScopedItem("goals360_weight_logs", userId) || "[]");
        if (weightLogs.length > 0) {
          const lastWeight = weightLogs[weightLogs.length - 1];
          let weightKg = lastWeight.weight;
          if (lastWeight.unit === "lbs" || lastWeight.unit === "lb") {
            weightKg = weightKg * 0.453592;
          }
          setWeight(weightKg);
        }
      }
    }
  }, [profile, userId]);

  // Calculate statistics
  const today = format(new Date(), "yyyy-MM-dd");
  const todayEntries = entries.filter(e => e.date === today);
  const todayTotal = todayEntries.reduce((sum, e) => sum + e.drinks, 0);
  
  // Calculate BAC for today
  const firstDrinkToday = todayEntries.length > 0 
    ? todayEntries.reduce((earliest, entry) => {
        const entryTime = entry.timestamp ? new Date(entry.timestamp) : new Date();
        const earliestTime = earliest.timestamp ? new Date(earliest.timestamp) : new Date();
        return entryTime < earliestTime ? entry : earliest;
      })
    : null;
  
  const hoursSinceFirstDrink = firstDrinkToday
    ? differenceInHours(new Date(), new Date(firstDrinkToday.timestamp || new Date()))
    : 0;
  
  const currentBAC = weight && weight > 0
    ? calculateBAC(todayTotal, weight, gender, hoursSinceFirstDrink)
    : 0;
  
  const bacStatus = getBACStatus(currentBAC);
  const hoursUntilSober = calculateTimeUntilSober(currentBAC);

  const thisWeek = entries.filter(e => {
    const entryDate = new Date(e.date);
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
    return entryDate >= weekStart && entryDate <= weekEnd;
  });
  const weekTotal = thisWeek.reduce((sum, e) => sum + e.drinks, 0);

  const thisMonth = entries.filter(e => {
    const entryDate = new Date(e.date);
    return entryDate.getMonth() === new Date().getMonth() && 
           entryDate.getFullYear() === new Date().getFullYear();
  });
  const monthTotal = thisMonth.reduce((sum, e) => sum + e.drinks, 0);

  // Weekly chart data
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    return {
      date: format(date, "yyyy-MM-dd"),
      day: format(date, "EEE"),
      drinks: entries
        .filter(e => e.date === format(date, "yyyy-MM-dd"))
        .reduce((sum, e) => sum + e.drinks, 0),
    };
  });

  const adjustDrinks = (delta: number) => {
    setDrinks(prev => Math.max(0, Math.min(20, prev + delta)));
  };

  const handleSave = () => {
    if (!userId) {
      toast.error("Please sign in to save entries.");
      return;
    }
    const newEntry: AlcoholEntry = {
      id: Date.now().toString(),
      date: today,
      drinks,
      type: selectedType,
      note: note.trim() || undefined,
      timestamp: new Date().toISOString(),
    };

    const updatedEntries = [...entries, newEntry];
    setEntries(updatedEntries);
    setUserScopedItem("goals360_alcohol_logs", userId, JSON.stringify(updatedEntries));
    
    setShowSuccess(true);
    setDrinks(1);
    setNote("");
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const handleGenderChange = (newGender: "male" | "female") => {
    if (!userId) {
      toast.error("Please sign in to save settings.");
      return;
    }
    setGender(newGender);
    setUserScopedItem("goals360_alcohol_gender", userId, newGender);
  };

  const handleDelete = (id: string) => {
    if (!userId) {
      toast.error("Please sign in to update entries.");
      return;
    }
    const updatedEntries = entries.filter(e => e.id !== id);
    setEntries(updatedEntries);
    setUserScopedItem("goals360_alcohol_logs", userId, JSON.stringify(updatedEntries));
  };

  const selectedDrinkType = drinkTypes.find(d => d.id === selectedType);

  return (
    <MobileLayout>
      {/* Header */}
      <div className="px-6 pt-4 pb-4 flex items-center gap-4 relative">
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-warning/20 to-transparent pointer-events-none" />
        <motion.button
          onClick={() => navigate(-1)}
          whileTap={{ scale: 0.95 }}
          className="w-11 h-11 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center backdrop-blur-sm z-10"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </motion.button>
        <h1 className="text-xl font-bold bg-gradient-to-r from-warning to-orange-600 bg-clip-text text-transparent z-10">
          Alcohol Tracker
        </h1>
      </div>

      <MobileContent className="space-y-6">
        {/* Informational Notice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-warning/10 border border-warning/30 rounded-2xl p-4 flex items-start gap-3"
        >
          <Info className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground mb-1">Purely Informational</p>
            <p className="text-xs text-muted-foreground">
              This tracker is for informational purposes only. It helps you monitor your consumption patterns and make informed decisions.
            </p>
          </div>
        </motion.div>

        {/* View Mode Toggle */}
        <div className="flex gap-2 bg-muted/30 rounded-2xl p-1">
          <motion.button
            onClick={() => setViewMode("log")}
            whileTap={{ scale: 0.95 }}
            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${
              viewMode === "log"
                ? "bg-gradient-to-r from-warning to-orange-600 text-white shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Log Entry
          </motion.button>
          <motion.button
            onClick={() => setViewMode("report")}
            whileTap={{ scale: 0.95 }}
            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${
              viewMode === "report"
                ? "bg-gradient-to-r from-warning to-orange-600 text-white shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Report
          </motion.button>
        </div>

        {viewMode === "log" ? (
          <>
            {/* Drink Type Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="text-sm font-semibold text-foreground mb-3 block">Drink Type</label>
              <div className="grid grid-cols-2 gap-3">
                {drinkTypes.map((type) => (
                  <motion.button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    whileTap={{ scale: 0.95 }}
                    className={`p-4 rounded-2xl border-2 transition-all ${
                      selectedType === type.id
                        ? "border-warning bg-warning/10"
                        : "border-border/30 bg-muted/30 hover:border-warning/50"
                    }`}
                  >
                    <div className="text-3xl mb-2">{type.emoji}</div>
                    <p className="text-sm font-semibold text-foreground">{type.label}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Drinks Counter */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-gradient-to-br from-card/90 to-muted/50 rounded-3xl p-6 border border-border/30 shadow-lg"
            >
              <label className="text-sm font-semibold text-foreground mb-4 block text-center">
                Number of Drinks
              </label>
              <div className="flex items-center justify-center gap-6 mb-4">
                <motion.button
                  onClick={() => adjustDrinks(-1)}
                  whileTap={{ scale: 0.9 }}
                  className="w-14 h-14 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center text-2xl font-bold text-foreground hover:bg-muted transition-colors"
                >
                  −
                </motion.button>
                
                <div className="text-center">
                  <motion.div
                    key={drinks}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    className="text-5xl font-bold bg-gradient-to-r from-warning to-orange-600 bg-clip-text text-transparent"
                  >
                    {drinks}
                  </motion.div>
                  <p className="text-muted-foreground mt-1">
                    {selectedDrinkType?.label} {drinks === 1 ? "drink" : "drinks"}
                  </p>
                </div>
                
                <motion.button
                  onClick={() => adjustDrinks(1)}
                  whileTap={{ scale: 0.9 }}
                  className="w-14 h-14 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center text-2xl font-bold text-foreground hover:bg-muted transition-colors"
                >
                  +
                </motion.button>
              </div>
            </motion.div>

            {/* Gender Selection */}
            {!weight && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-muted/50 rounded-2xl p-4 border border-border/30"
              >
                <label className="text-sm font-semibold text-foreground mb-3 block">
                  Gender (for BAC calculation)
                </label>
                <div className="flex gap-2">
                  {(["male", "female"] as const).map((g) => (
                    <motion.button
                      key={g}
                      onClick={() => handleGenderChange(g)}
                      whileTap={{ scale: 0.95 }}
                      className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${
                        gender === g
                          ? "bg-gradient-to-r from-warning to-orange-600 text-white shadow-lg"
                          : "bg-muted/30 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {g === "male" ? "Male" : "Female"}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Weight Input (if not in profile) */}
            {!weight && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-muted/50 rounded-2xl p-4 border border-border/30"
              >
                <label className="text-sm font-semibold text-foreground mb-3 block">
                  Weight (kg) - for BAC calculation
                </label>
                <div className="flex items-center gap-4">
                  <motion.button
                    onClick={() => setWeight(prev => Math.max(30, (prev || 70) - 1))}
                    whileTap={{ scale: 0.9 }}
                    className="w-10 h-10 rounded-full bg-card border border-border/50 flex items-center justify-center text-lg font-bold text-foreground"
                  >
                    −
                  </motion.button>
                  <div className="flex-1 text-center">
                    <input
                      type="number"
                      value={weight || 70}
                      onChange={(e) => setWeight(Math.max(30, Math.min(200, parseFloat(e.target.value) || 70)))}
                      className="text-2xl font-bold text-foreground bg-transparent border-none text-center w-full focus:outline-none"
                      min="30"
                      max="200"
                    />
                    <span className="text-muted-foreground ml-1">kg</span>
                  </div>
                  <motion.button
                    onClick={() => setWeight(prev => Math.min(200, (prev || 70) + 1))}
                    whileTap={{ scale: 0.9 }}
                    className="w-10 h-10 rounded-full bg-card border border-border/50 flex items-center justify-center text-lg font-bold text-foreground"
                  >
                    +
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Today's Total & BAC */}
            {todayTotal > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-warning/10 border border-warning/30 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Today's Total</p>
                    <p className="text-2xl font-bold text-warning">{todayTotal} drinks</p>
                  </div>
                  <Calendar className="w-8 h-8 text-warning/50" />
                </div>
                
                {weight && weight > 0 && (
                  <div className="pt-3 border-t border-warning/20">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs text-muted-foreground">Estimated BAC</p>
                      <AlertTriangle className={`w-4 h-4 ${bacStatus.color}`} />
                    </div>
                    <div className="flex items-baseline gap-2 mb-1">
                      <p className={`text-3xl font-bold ${bacStatus.color}`}>
                        {(currentBAC * 1000).toFixed(2)}
                      </p>
                      <p className="text-sm text-muted-foreground">‰ (per mille)</p>
                    </div>
                    <p className={`text-xs font-semibold ${bacStatus.color} mb-1`}>
                      {bacStatus.level} - {bacStatus.message}
                    </p>
                    {currentBAC > 0 && (
                      <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Estimated time until sober: ~{hoursUntilSober} hour{hoursUntilSober !== 1 ? 's' : ''}</span>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground/70 mt-2 italic">
                      *BAC estimates are approximate and for informational purposes only
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Note */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <label className="text-sm font-semibold text-foreground mb-2 block">Note (optional)</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add any notes about this entry..."
                rows={2}
                className="w-full px-4 py-3 rounded-2xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-warning/50 transition-all resize-none"
              />
            </motion.div>

            {/* Save Button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              onClick={handleSave}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 rounded-2xl text-base font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-warning to-orange-600 text-white shadow-lg shadow-warning/30"
            >
              <Wine className="w-5 h-5" />
              Log Entry
            </motion.button>
          </>
        ) : (
          <>
            {/* Statistics Cards */}
            <div className="grid grid-cols-3 gap-3">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-muted/50 rounded-2xl p-4 border border-border/30 text-center"
              >
                <p className="text-xs text-muted-foreground mb-1">Today</p>
                <p className="text-xl font-bold text-foreground">{todayTotal}</p>
                <p className="text-xs text-muted-foreground">drinks</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-muted/50 rounded-2xl p-4 border border-border/30 text-center"
              >
                <p className="text-xs text-muted-foreground mb-1">This Week</p>
                <p className="text-xl font-bold text-foreground">{weekTotal}</p>
                <p className="text-xs text-muted-foreground">drinks</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-muted/50 rounded-2xl p-4 border border-border/30 text-center"
              >
                <p className="text-xs text-muted-foreground mb-1">This Month</p>
                <p className="text-xl font-bold text-foreground">{monthTotal}</p>
                <p className="text-xs text-muted-foreground">drinks</p>
              </motion.div>
            </div>

            {/* BAC Display in Report */}
            {weight && weight > 0 && todayTotal > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-warning/20 to-orange-500/20 border-2 border-warning/30 rounded-3xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-warning" />
                    Current BAC Estimate
                  </h3>
                </div>
                <div className="text-center mb-4">
                  <div className="flex items-baseline justify-center gap-2 mb-2">
                    <p className={`text-5xl font-bold ${bacStatus.color}`}>
                      {(currentBAC * 1000).toFixed(2)}
                    </p>
                    <p className="text-lg text-muted-foreground">‰</p>
                  </div>
                  <p className={`text-base font-semibold ${bacStatus.color} mb-1`}>
                    {bacStatus.level}
                  </p>
                  <p className="text-sm text-muted-foreground">{bacStatus.message}</p>
                </div>
                {currentBAC > 0 && (
                  <div className="bg-background/50 rounded-2xl p-4 border border-warning/20">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2">
                      <Clock className="w-4 h-4" />
                      <span>Time until sober</span>
                    </div>
                    <p className="text-2xl font-bold text-foreground text-center">
                      ~{hoursUntilSober} hour{hoursUntilSober !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}
                <p className="text-xs text-muted-foreground/70 text-center mt-4 italic">
                  *Estimates are approximate. Actual BAC varies based on many factors.
                </p>
              </motion.div>
            )}

            {/* Weekly Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-card/90 to-muted/50 rounded-3xl p-6 border border-border/30 shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-warning" />
                  Weekly Overview
                </h3>
              </div>
              <div className="flex items-end justify-between gap-2 h-32">
                {weekDays.map((day, index) => {
                  const maxDrinks = Math.max(...weekDays.map(d => d.drinks), 1);
                  const height = (day.drinks / maxDrinks) * 100;
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex items-end justify-center h-24">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${height}%` }}
                          transition={{ delay: 0.3 + index * 0.05, duration: 0.5 }}
                          className={`w-full rounded-t-lg ${
                            day.drinks > 0
                              ? "bg-gradient-to-t from-warning to-orange-500"
                              : "bg-muted/30"
                          } min-h-[4px]`}
                        />
                      </div>
                      <p className="text-xs font-medium text-foreground">{day.drinks}</p>
                      <p className="text-xs text-muted-foreground">{day.day}</p>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Recent Entries */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-warning" />
                Recent Entries
              </h3>
              {entries.length === 0 ? (
                <div className="bg-muted/30 rounded-2xl p-8 text-center border border-border/30">
                  <Wine className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-muted-foreground">No entries yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Start logging to see your data</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {entries
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 10)
                    .map((entry) => {
                      const drinkType = drinkTypes.find(d => d.id === entry.type);
                      return (
                        <motion.div
                          key={entry.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="bg-muted/30 rounded-2xl p-4 border border-border/30 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div className="text-2xl">{drinkType?.emoji || "🍺"}</div>
                            <div>
                              <p className="text-sm font-semibold text-foreground">
                                {entry.drinks} {entry.drinks === 1 ? "drink" : "drinks"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(entry.date), "MMM d, yyyy")}
                              </p>
                              {entry.note && (
                                <p className="text-xs text-muted-foreground mt-1 italic">{entry.note}</p>
                              )}
                            </div>
                          </div>
                          <motion.button
                            onClick={() => handleDelete(entry.id)}
                            whileTap={{ scale: 0.9 }}
                            className="text-xs text-destructive hover:underline"
                          >
                            Delete
                          </motion.button>
                        </motion.div>
                      );
                    })}
                </div>
              )}
            </motion.div>
          </>
        )}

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
              className="bg-warning/20 border border-warning/50 rounded-3xl p-8 flex flex-col items-center gap-4 mx-6"
            >
              <div className="w-16 h-16 rounded-full bg-warning flex items-center justify-center">
                <Check className="w-8 h-8 text-white" />
              </div>
              <p className="text-lg font-semibold text-foreground">Entry logged!</p>
              <p className="text-sm text-muted-foreground text-center">Your data has been saved.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileLayout>
  );
}
