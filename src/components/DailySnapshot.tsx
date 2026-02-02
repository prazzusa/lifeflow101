import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { 
  Flame, 
  Droplets, 
  Footprints, 
  Bell, 
  ChevronRight,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Check,
  Clock,
  Award,
  Settings2
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CalorieGoalsSheet } from "@/components/CalorieGoalsSheet";

// Design system colors
const COLORS = {
  background: "#0E1117",
  cardSurface: "rgba(255,255,255,0.04)",
  cardBorder: "rgba(255,255,255,0.08)",
  calories: "#FDBA2D",
  protein: "#4ADE80",
  carbs: "#60A5FA",
  fat: "#F59E0B",
  weight: "#22D3EE",
  microWins: "#34D399",
  reminders: "#FCA5A5",
  textPrimary: "#E5E7EB",
  textSecondary: "#9CA3AF",
  textMuted: "#6B7280",
};

export type PersonaSnapshotType =
  | "balanced"
  | "fitness-focused"
  | "professional-driven"
  | "wellness-seeker"
  | "holistic-achiever"
  | "getting-started";

interface DailySnapshotProps {
  personaType: PersonaSnapshotType;
  habitsCompletion: number;
  habitsDelta: number;
  hasFitness: boolean;
  hasPersonal: boolean;
  hasProfessional: boolean;
  hasFinancial: boolean;
  weightValue?: number | null;
  weightUnit?: string | null;
  reflectionCount: number;
  onViewDetails: () => void;
}

interface MacroData {
  consumed: number;
  goal: number;
}

interface WeightLogEntry {
  date: string;
  value: number;
}

interface Reminder {
  id: string;
  title: string;
  time: string;
  isNear: boolean;
  completed: boolean;
}

// Animated number component
function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    const duration = 300;
    const start = performance.now();
    const startValue = displayValue;
    
    const animate = (currentTime: number) => {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startValue + (value - startValue) * eased));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value]);
  
  return <span>{displayValue.toLocaleString()}{suffix}</span>;
}

// Circular progress ring for calories/macros
function CaloriesRing({ 
  calories, 
  goal, 
  protein, 
  carbs, 
  fat 
}: { 
  calories: number; 
  goal: number; 
  protein: MacroData;
  carbs: MacroData;
  fat: MacroData;
}) {
  const size = 120;
  const strokeWidth = 8;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  
  const calorieProgress = Math.min(calories / goal, 1);
  const calorieOffset = circumference - (calorieProgress * circumference);
  
  // Inner macro arcs
  const innerRadius = radius - 14;
  const innerCircumference = 2 * Math.PI * innerRadius;
  const macroTotal = protein.goal + carbs.goal + fat.goal;
  
  const proteinAngle = (protein.goal / macroTotal) * 360;
  const carbsAngle = (carbs.goal / macroTotal) * 360;
  const fatAngle = (fat.goal / macroTotal) * 360;
  
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background ring */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        
        {/* Calories progress ring */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          stroke={COLORS.calories}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: calorieOffset }}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          style={{ filter: `drop-shadow(0 0 6px ${COLORS.calories}40)` }}
        />
        
        {/* Inner macro segments */}
        <circle
          cx={center}
          cy={center}
          r={innerRadius}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={4}
          fill="none"
        />
        
        {/* Protein arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={innerRadius}
          stroke={COLORS.protein}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${(proteinAngle / 360) * innerCircumference * (protein.consumed / protein.goal)} ${innerCircumference}`}
          initial={{ strokeDashoffset: innerCircumference }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
        />
        
        {/* Carbs arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={innerRadius}
          stroke={COLORS.carbs}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${(carbsAngle / 360) * innerCircumference * (carbs.consumed / carbs.goal)} ${innerCircumference}`}
          strokeDashoffset={-(proteinAngle / 360) * innerCircumference}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        />
        
        {/* Fat arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={innerRadius}
          stroke={COLORS.fat}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${(fatAngle / 360) * innerCircumference * (fat.consumed / fat.goal)} ${innerCircumference}`}
          strokeDashoffset={-((proteinAngle + carbsAngle) / 360) * innerCircumference}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </svg>
      
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold" style={{ color: COLORS.textPrimary }}>
          {Math.round((calories / goal) * 100)}%
        </span>
      </div>
    </div>
  );
}

// Weight trend mini graph
function WeightTrendGraph({ data, unit }: { data: WeightLogEntry[]; unit: string }) {
  if (data.length < 2) {
    return (
      <div className="flex items-center justify-center h-20 text-sm" style={{ color: COLORS.textMuted }}>
        Not enough data
      </div>
    );
  }
  
  const values = data.map(d => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((d.value - min) / range) * 80 - 10;
    return { x, y, value: d.value, date: d.date };
  });
  
  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
  
  const areaD = `${pathD} L 100 100 L 0 100 Z`;
  
  return (
    <div className="relative h-20 w-full">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={`${COLORS.weight}30`} />
            <stop offset="100%" stopColor={`${COLORS.weight}00`} />
          </linearGradient>
        </defs>
        
        {/* Area fill */}
        <motion.path
          d={areaD}
          fill="url(#weightGradient)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        />
        
        {/* Line */}
        <motion.path
          d={pathD}
          fill="none"
          stroke={COLORS.weight}
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
        />
        
        {/* Current point */}
        <motion.circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="3"
          fill={COLORS.weight}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3, delay: 0.8 }}
          style={{ filter: `drop-shadow(0 0 4px ${COLORS.weight})` }}
        />
      </svg>
    </div>
  );
}

// Macro progress bar
function MacroBar({ label, consumed, goal, color }: { label: string; consumed: number; goal: number; color: string }) {
  const progress = Math.min(consumed / goal, 1) * 100;
  
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs w-16" style={{ color: COLORS.textSecondary }}>{label}</span>
      <div className="flex-1 h-1 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.35, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
      <span className="text-xs w-20 text-right" style={{ color: COLORS.textSecondary }}>
        {consumed}g / {goal}g
      </span>
    </div>
  );
}

// Micro win card
function MicroWinCard({ text, delay }: { text: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.24, delay, ease: [0.2, 0.8, 0.2, 1] }}
      className="flex items-center gap-2 px-3 py-2 rounded-xl"
      style={{ 
        backgroundColor: COLORS.cardSurface,
        border: `1px solid ${COLORS.cardBorder}`
      }}
    >
      <Sparkles className="w-3.5 h-3.5" style={{ color: COLORS.microWins }} />
      <span className="text-xs" style={{ color: COLORS.textSecondary }}>{text}</span>
    </motion.div>
  );
}

// Reminder item
function ReminderItem({ reminder, onComplete }: { reminder: Reminder; onComplete: (id: string) => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className="flex items-center justify-between py-2.5 px-3 rounded-xl group"
      style={{ 
        backgroundColor: COLORS.cardSurface,
        border: `1px solid ${reminder.isNear ? COLORS.reminders + '40' : COLORS.cardBorder}`
      }}
    >
      <div className="flex items-center gap-3">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => onComplete(reminder.id)}
          className="w-5 h-5 rounded-full border flex items-center justify-center transition-colors"
          style={{ 
            borderColor: reminder.completed ? COLORS.microWins : COLORS.textMuted,
            backgroundColor: reminder.completed ? COLORS.microWins + '20' : 'transparent'
          }}
        >
          {reminder.completed && <Check className="w-3 h-3" style={{ color: COLORS.microWins }} />}
        </motion.button>
        <span 
          className={`text-sm ${reminder.completed ? 'line-through' : ''}`}
          style={{ color: reminder.completed ? COLORS.textMuted : COLORS.textPrimary }}
        >
          {reminder.title}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        {reminder.isNear && !reminder.completed && (
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Bell className="w-3.5 h-3.5" style={{ color: COLORS.reminders }} />
          </motion.div>
        )}
        <span className="text-xs" style={{ color: COLORS.textMuted }}>{reminder.time}</span>
      </div>
    </motion.div>
  );
}

export function DailySnapshot(props: DailySnapshotProps) {
  const {
    personaType,
    habitsCompletion,
    habitsDelta,
    weightValue,
    weightUnit,
    onViewDetails,
  } = props;

  // State for data
  const [caloriesData, setCaloriesData] = useState({ consumed: 0, goal: 2000 });
  const [macros, setMacros] = useState({
    protein: { consumed: 0, goal: 120 },
    carbs: { consumed: 0, goal: 250 },
    fat: { consumed: 0, goal: 54 }
  });
  const [weightHistory, setWeightHistory] = useState<WeightLogEntry[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [streakDays, setStreakDays] = useState(0);
  const [unitToggle, setUnitToggle] = useState<'lbs' | 'kg'>(weightUnit === 'kg' ? 'kg' : 'lbs');
  const [importedSteps, setImportedSteps] = useState<number | null>(null);
  const [importedWeight, setImportedWeight] = useState<number | null>(null);
  const [goalsSheetOpen, setGoalsSheetOpen] = useState(false);

  // Fetch user's custom nutrition goals from profile
  useEffect(() => {
    const fetchNutritionGoals = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('calorie_goal, protein_goal, carbs_goal, fat_goal')
        .eq('user_id', user.id)
        .single();

      if (profile) {
        if (profile.calorie_goal) {
          setCaloriesData(prev => ({ ...prev, goal: profile.calorie_goal }));
        }
        if (profile.protein_goal || profile.carbs_goal || profile.fat_goal) {
          setMacros(prev => ({
            protein: { ...prev.protein, goal: profile.protein_goal || prev.protein.goal },
            carbs: { ...prev.carbs, goal: profile.carbs_goal || prev.carbs.goal },
            fat: { ...prev.fat, goal: profile.fat_goal || prev.fat.goal }
          }));
        }
      }
    };
    fetchNutritionGoals();
  }, []);

  // Fetch nutrition data
  useEffect(() => {
    const fetchNutritionData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];
      const { data: foodLogs } = await supabase
        .from('food_logs')
        .select('total_calories, foods')
        .eq('user_id', user.id)
        .eq('log_date', today);

      if (foodLogs && foodLogs.length > 0) {
        const totalCals = foodLogs.reduce((sum, log) => sum + (log.total_calories || 0), 0);
        setCaloriesData(prev => ({ ...prev, consumed: totalCals }));
        
        // Parse macros from foods if available
        let totalProtein = 0, totalCarbs = 0, totalFat = 0;
        foodLogs.forEach(log => {
          if (log.foods && Array.isArray(log.foods)) {
            (log.foods as any[]).forEach(food => {
              totalProtein += food.protein || 0;
              totalCarbs += food.carbs || 0;
              totalFat += food.fat || 0;
            });
          }
        });
        setMacros(prev => ({
          protein: { ...prev.protein, consumed: totalProtein },
          carbs: { ...prev.carbs, consumed: totalCarbs },
          fat: { ...prev.fat, consumed: totalFat }
        }));
      }
    };
    fetchNutritionData();
  }, []);

  // Fetch weight history (4 months)
  useEffect(() => {
    const fetchWeightHistory = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const fourMonthsAgo = new Date();
      fourMonthsAgo.setMonth(fourMonthsAgo.getMonth() - 4);

      const { data: weightLogs } = await supabase
        .from('weight_logs')
        .select('log_date, weight_value, weight_unit')
        .eq('user_id', user.id)
        .gte('log_date', fourMonthsAgo.toISOString().split('T')[0])
        .order('log_date', { ascending: true });

      const { data: importedWeights } = await supabase
        .from('imported_activities')
        .select('activity_date, value, unit')
        .eq('user_id', user.id)
        .eq('activity_type', 'weight')
        .gte('activity_date', fourMonthsAgo.toISOString().split('T')[0])
        .order('activity_date', { ascending: true });

      const combined = [
        ...(weightLogs || []).map(log => ({
          date: log.log_date,
          value: unitToggle === 'kg' && log.weight_unit === 'lbs' 
            ? log.weight_value * 0.453592 
            : unitToggle === 'lbs' && log.weight_unit === 'kg'
            ? log.weight_value * 2.20462
            : log.weight_value
        })),
        ...(importedWeights || []).map(log => ({
          date: log.activity_date,
          value: unitToggle === 'kg' && log.unit === 'lbs'
            ? Number(log.value) * 0.453592
            : unitToggle === 'lbs' && log.unit === 'kg'
            ? Number(log.value) * 2.20462
            : Number(log.value),
        })),
      ];

      if (combined.length > 0) {
        combined.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setWeightHistory(combined);
      }
    };
    fetchWeightHistory();
  }, [unitToggle]);

  // Fetch imported activity data (steps/weight)
  useEffect(() => {
    const fetchImports = async () => {
      try {
        const savedSettings = localStorage.getItem("goals360_settings");
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          if (parsed.healthIntegrations === false) return;
        }
        const savedProfilePrefs = localStorage.getItem("goals360_profile_prefs");
        if (savedProfilePrefs) {
          const parsedProfile = JSON.parse(savedProfilePrefs);
          if (parsedProfile.healthIntegrationEnabled === false) return;
        }
      } catch {
        // ignore settings parse errors
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];
      const { data } = await supabase
        .from('imported_activities')
        .select('activity_type, value')
        .eq('user_id', user.id)
        .eq('activity_date', today);

      if (data && data.length > 0) {
        const steps = data
          .filter(row => row.activity_type === 'steps')
          .reduce((sum, row) => sum + Number(row.value || 0), 0);
        const latestWeight = data.find(row => row.activity_type === 'weight');
        if (steps > 0) setImportedSteps(steps);
        if (latestWeight?.value) setImportedWeight(Number(latestWeight.value));
      }
    };
    fetchImports();
  }, []);

  // Fetch reminders
  useEffect(() => {
    const fetchReminders = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];
      const { data: reminderData } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', user.id)
        .order('reminder_time', { ascending: true })
        .limit(5);

      if (reminderData) {
        const now = new Date();
        const mapped = reminderData.map(r => {
          const reminderTime = new Date(`${today}T${r.reminder_time}`);
          const diffMs = reminderTime.getTime() - now.getTime();
          const diffMins = diffMs / (1000 * 60);
          
          return {
            id: r.id,
            title: r.title,
            time: r.reminder_time.substring(0, 5),
            isNear: diffMins > 0 && diffMins <= 30,
            completed: r.completed
          };
        });
        setReminders(mapped);
      }
    };
    fetchReminders();
  }, []);

  // Calculate streak
  useEffect(() => {
    const fetchStreak = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: habits } = await supabase
        .from('habits')
        .select('completed_at')
        .eq('user_id', user.id)
        .eq('completed', true)
        .order('completed_at', { ascending: false });

      if (habits && habits.length > 0) {
        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const uniqueDates = [...new Set(habits.map(h => h.completed_at?.split('T')[0]))].filter(Boolean);
        
        for (let i = 0; i < uniqueDates.length; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(checkDate.getDate() - i);
          const dateStr = checkDate.toISOString().split('T')[0];
          
          if (uniqueDates.includes(dateStr)) {
            streak++;
          } else {
            break;
          }
        }
        setStreakDays(streak);
      }
    };
    fetchStreak();
  }, []);

  const handleCompleteReminder = async (id: string) => {
    setReminders(prev => prev.map(r => 
      r.id === id ? { ...r, completed: !r.completed } : r
    ));
    
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
      await supabase
        .from('reminders')
        .update({ completed: !reminder.completed, completed_at: new Date().toISOString() })
        .eq('id', id);
    }
  };

  const caloriesRemaining = caloriesData.goal - caloriesData.consumed;
  const avgPerDay = Math.round(caloriesData.consumed);

  // Generate micro wins based on data
  const microWins = [];
  if (macros.protein.consumed > 80) {
    microWins.push(`+${macros.protein.consumed}g protein today`);
  }
  if (habitsCompletion > 0) {
    microWins.push(`${habitsCompletion}% habits completed`);
  }
  if (habitsDelta > 0) {
    microWins.push(`+${habitsDelta}% vs yesterday`);
  }
  if (streakDays >= 3) {
    microWins.push(`${streakDays} day streak 🔥`);
  }
  if (importedSteps && importedSteps > 0) {
    microWins.push(`${importedSteps.toLocaleString()} steps recorded`);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
      className="space-y-4"
    >
      {/* TILE 1: Daily Calories + Macros */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32 }}
        className="rounded-3xl p-5"
        style={{
          background: `linear-gradient(135deg, ${COLORS.cardSurface}, rgba(255,255,255,0.02))`,
          border: `1px solid ${COLORS.cardBorder}`,
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
        }}
      >
        {/* Header */}
        <p className="text-xs uppercase tracking-wider mb-3" style={{ color: COLORS.textMuted }}>
          Daily Nutrition
        </p>

        <div className="flex items-start gap-5">
          {/* Left: Calories & Macros */}
          <div className="flex-1 space-y-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold" style={{ color: COLORS.textPrimary }}>
                  <AnimatedNumber value={caloriesData.consumed} />
                </span>
                <span className="text-sm" style={{ color: COLORS.textMuted }}>
                  of {caloriesData.goal.toLocaleString()}
                </span>
              </div>
              <p className="text-sm mt-1" style={{ color: COLORS.calories }}>
                {caloriesRemaining > 0 ? `${caloriesRemaining.toLocaleString()} left` : 'Goal reached!'}
              </p>
            </div>

            <div className="space-y-2.5">
              <MacroBar label="Protein" consumed={macros.protein.consumed} goal={macros.protein.goal} color={COLORS.protein} />
              <MacroBar label="Carbs" consumed={macros.carbs.consumed} goal={macros.carbs.goal} color={COLORS.carbs} />
              <MacroBar label="Fat" consumed={macros.fat.consumed} goal={macros.fat.goal} color={COLORS.fat} />
            </div>
          </div>

          {/* Right: Circular Ring with Goals Button */}
          <div className="relative">
            <CaloriesRing
              calories={caloriesData.consumed}
              goal={caloriesData.goal}
              protein={macros.protein}
              carbs={macros.carbs}
              fat={macros.fat}
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setGoalsSheetOpen(true)}
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 rounded-lg"
              style={{ backgroundColor: 'rgba(0,0,0,0.6)', border: `1px solid ${COLORS.cardBorder}` }}
            >
              <Settings2 className="w-3 h-3" style={{ color: COLORS.calories }} />
              <span className="text-[10px]" style={{ color: COLORS.textSecondary }}>Set goals</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* TILE 2: Weight Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.08 }}
        className="rounded-3xl p-5"
        style={{
          background: `linear-gradient(135deg, ${COLORS.cardSurface}, rgba(255,255,255,0.02))`,
          border: `1px solid ${COLORS.cardBorder}`,
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold" style={{ color: COLORS.textPrimary }}>
              {(weightValue ?? importedWeight)?.toFixed(1) || '--'}
            </span>
            <span className="text-sm" style={{ color: COLORS.textMuted }}>
              {unitToggle}
            </span>
            {weightHistory.length >= 2 && (
              <div className="flex items-center gap-1">
                {weightHistory[weightHistory.length - 1]?.value < weightHistory[weightHistory.length - 2]?.value ? (
                  <>
                    <TrendingDown className="w-4 h-4" style={{ color: COLORS.microWins }} />
                    <span className="text-xs" style={{ color: COLORS.microWins }}>
                      {Math.abs(weightHistory[weightHistory.length - 1].value - weightHistory[weightHistory.length - 2].value).toFixed(1)} {unitToggle}
                    </span>
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4" style={{ color: COLORS.textMuted }} />
                    <span className="text-xs" style={{ color: COLORS.textMuted }}>
                      +{Math.abs(weightHistory[weightHistory.length - 1]?.value - weightHistory[weightHistory.length - 2]?.value || 0).toFixed(1)} {unitToggle}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
          
          {/* Unit toggle */}
          <div 
            className="flex rounded-full p-0.5"
            style={{ backgroundColor: COLORS.cardSurface, border: `1px solid ${COLORS.cardBorder}` }}
          >
            <button
              onClick={() => setUnitToggle('kg')}
              className="px-3 py-1 text-xs rounded-full transition-colors"
              style={{
                backgroundColor: unitToggle === 'kg' ? COLORS.weight + '30' : 'transparent',
                color: unitToggle === 'kg' ? COLORS.weight : COLORS.textMuted
              }}
            >
              kg
            </button>
            <button
              onClick={() => setUnitToggle('lbs')}
              className="px-3 py-1 text-xs rounded-full transition-colors"
              style={{
                backgroundColor: unitToggle === 'lbs' ? COLORS.weight + '30' : 'transparent',
                color: unitToggle === 'lbs' ? COLORS.weight : COLORS.textMuted
              }}
            >
              lbs
            </button>
          </div>
        </div>

        <WeightTrendGraph data={weightHistory} unit={unitToggle} />
        
        <p className="text-xs mt-2 text-center" style={{ color: COLORS.textMuted }}>
          4 month trend
        </p>
      </motion.div>

      {/* TILE 4: Micro Wins + Streak */}
      <div className="grid grid-cols-2 gap-3">
        {/* Micro Wins */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.16 }}
          className="rounded-3xl p-4"
          style={{
            background: COLORS.cardSurface,
            border: `1px solid ${COLORS.cardBorder}`,
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4" style={{ color: COLORS.microWins }} />
            <span className="text-xs font-medium" style={{ color: COLORS.textPrimary }}>Micro Wins</span>
          </div>
          <div className="space-y-2">
            {microWins.length > 0 ? (
              microWins.slice(0, 3).map((win, i) => (
                <MicroWinCard key={i} text={win} delay={0.2 + i * 0.05} />
              ))
            ) : (
              <p className="text-xs" style={{ color: COLORS.textMuted }}>Complete habits to earn wins!</p>
            )}
          </div>
        </motion.div>

        {/* Streak */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.2 }}
          className="rounded-3xl p-4 flex flex-col items-center justify-center"
          style={{
            background: `linear-gradient(135deg, rgba(253,186,45,0.1), ${COLORS.cardSurface})`,
            border: `1px solid rgba(253,186,45,0.2)`,
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
          }}
        >
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Flame className="w-10 h-10" style={{ color: COLORS.calories }} />
          </motion.div>
          <span className="text-3xl font-bold mt-2" style={{ color: COLORS.textPrimary }}>
            {streakDays}
          </span>
          <span className="text-xs" style={{ color: COLORS.textMuted }}>day streak</span>
          {streakDays > 7 && (
            <p className="text-xs text-center mt-2" style={{ color: COLORS.textSecondary }}>
              You usually miss habits after 9pm
            </p>
          )}
        </motion.div>
      </div>

      {/* TILE 5: Reminders */}
      {reminders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.24 }}
          className="rounded-3xl p-5"
          style={{
            background: COLORS.cardSurface,
            border: `1px solid ${COLORS.cardBorder}`,
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" style={{ color: COLORS.reminders }} />
              <span className="text-sm font-medium" style={{ color: COLORS.textPrimary }}>Reminders</span>
            </div>
            <span className="text-xs" style={{ color: COLORS.textMuted }}>Today</span>
          </div>
          
          <div className="space-y-2">
            <AnimatePresence>
              {reminders.slice(0, 4).map(reminder => (
                <ReminderItem 
                  key={reminder.id} 
                  reminder={reminder} 
                  onComplete={handleCompleteReminder}
                />
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* FOOTER: View More Insights */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.28 }}
        whileTap={{ scale: 0.98 }}
        onClick={onViewDetails}
        className="w-full rounded-3xl p-5 flex items-center justify-between group"
        style={{
          background: `linear-gradient(135deg, ${COLORS.cardSurface}, rgba(255,255,255,0.02))`,
          border: `1px solid ${COLORS.cardBorder}`,
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
        }}
      >
        <div>
          <p className="text-sm font-medium text-left" style={{ color: COLORS.textPrimary }}>
            View More Insights →
          </p>
          <p className="text-xs mt-0.5 text-left" style={{ color: COLORS.textMuted }}>
            Trends, habits, patterns, and progress
          </p>
        </div>
        <motion.div
          className="w-8 h-8 rounded-full flex items-center justify-center"
          style={{ backgroundColor: COLORS.cardSurface }}
          whileHover={{ x: 4 }}
          transition={{ duration: 0.18 }}
        >
          <ChevronRight className="w-4 h-4" style={{ color: COLORS.textSecondary }} />
        </motion.div>
      </motion.button>

      {/* Calorie Goals Editor Sheet */}
      <CalorieGoalsSheet
        open={goalsSheetOpen}
        onOpenChange={setGoalsSheetOpen}
        currentGoals={{
          calories: caloriesData.goal,
          protein: macros.protein.goal,
          carbs: macros.carbs.goal,
          fat: macros.fat.goal,
        }}
        onGoalsUpdated={(newGoals) => {
          setCaloriesData(prev => ({ ...prev, goal: newGoals.calories }));
          setMacros(prev => ({
            protein: { ...prev.protein, goal: newGoals.protein },
            carbs: { ...prev.carbs, goal: newGoals.carbs },
            fat: { ...prev.fat, goal: newGoals.fat },
          }));
        }}
      />
    </motion.section>
  );
}
