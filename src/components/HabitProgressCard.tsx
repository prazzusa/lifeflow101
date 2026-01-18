import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { Check, HelpCircle, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface HabitProgress {
  id: string;
  title: string;
  icon: string;
  progress: number;
  color: string;
  completed?: boolean;
  category?: string;
}

interface HabitProgressCardProps {
  habits: HabitProgress[];
  onSetProgress?: (id: string, progress: number) => void;
  onComplete?: (id: string) => void;
  onDelete?: (id: string) => void;
  onNeedHelp?: () => void;
}

const categoryGradients = [
  "from-[hsl(220,100%,60%)] to-[hsl(263,70%,50%)]",
  "from-[hsl(142,71%,45%)] to-[hsl(168,70%,50%)]",
  "from-[hsl(38,92%,50%)] to-[hsl(45,86%,55%)]",
  "from-[hsl(263,70%,65%)] to-[hsl(280,70%,60%)]",
];

export function HabitProgressCard({ habits, onSetProgress, onComplete, onDelete, onNeedHelp }: HabitProgressCardProps) {
  const navigate = useNavigate();
  const incompleteHabits = habits.filter((h) => !h.completed);
  const hasNoHabits = habits.length === 0;

  // Accent color mapping (category -> token)
  const accentMap: Record<string, string> = {
    personal: 'var(--accent-mint)',
    fitness: 'var(--accent-aqua)',
    financial: 'var(--accent-amber)',
    professional: 'var(--accent-violet)',
    nutrition: 'var(--accent-coral)',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="rounded-[var(--card-radius)] p-4"
      style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.03))', boxShadow: 'var(--surface-shadow)', border: '1px solid var(--surface-border)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="text-lg font-semibold text-[var(--text-secondary)]">Today's Habits</h3>
        {!hasNoHabits && (
          <span className="text-sm font-medium px-3 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}>
            {habits.filter((h) => h.completed).length}/{habits.length}
          </span>
        )}
      </div>

      {hasNoHabits ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200 }} className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[rgba(255,255,255,0.04)] flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-[var(--text-primary)]" />
          </motion.div>
          <h4 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Start Your Journey</h4>
          <p className="text-sm text-[var(--text-muted)] mb-6 max-w-xs mx-auto">Create your first habit and begin building a better you, one step at a time.</p>
          <motion.button onClick={onNeedHelp || (() => navigate('/add-habit'))} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full py-3.5 px-6 rounded-2xl gradient-primary text-primary-foreground text-base font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all">
            <HelpCircle className="w-5 h-5" />
            Need Help Setting Habits?
          </motion.button>
        </motion.div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {incompleteHabits.length === 0 ? (
              <p className="text-[var(--text-muted)]">All habits completed! 🎉</p>
            ) : (
              incompleteHabits.slice(0, 5).map((habit, index) => (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  accent={accentMap[habit.category || "personal"] || 'var(--accent-aqua)'}
                  onSetProgress={(p) => onSetProgress?.(habit.id, p)}
                  onComplete={() => onComplete?.(habit.id)}
                  onDelete={() => onDelete?.(habit.id)}
                />
              ))
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}

function HabitRow({ 
  habit, 
  accent, 
  onSetProgress, 
  onComplete,
  onDelete 
}: { 
  habit: HabitProgress; 
  accent: string; 
  onSetProgress?: (p: number) => void; 
  onComplete?: () => void;
  onDelete?: () => void;
}) {
  const [isCompleting, setIsCompleting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Swipe-to-delete motion values
  const x = useMotionValue(0);
  const deleteOpacity = useTransform(x, [-100, -50, 0], [1, 0.5, 0]);
  const deleteScale = useTransform(x, [-100, -50, 0], [1, 0.8, 0.6]);
  const rowOpacity = useTransform(x, [-150, -100, 0], [0.3, 0.8, 1]);

  const pipCount = Math.round(habit.progress / 20);

  const handlePipTap = (idx: number) => {
    const newProgress = (idx + 1) * 20;
    onSetProgress?.(newProgress);
    if (newProgress >= 100) {
      setIsCompleting(true);
      setTimeout(() => onComplete?.(), 320);
    }
  };

  const handleCompleteTap = () => {
    setIsCompleting(true);
    setTimeout(() => onComplete?.(), 220);
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -100) {
      // Trigger delete
      setIsDeleting(true);
      setTimeout(() => {
        onDelete?.();
      }, 200);
    }
  };

  return (
    <motion.div
      layout
      className="relative overflow-hidden rounded-xl"
    >
      {/* Delete background */}
      <motion.div
        className="absolute inset-y-0 right-0 flex items-center justify-end px-4 rounded-xl"
        style={{ 
          background: 'linear-gradient(90deg, transparent, hsl(0, 84%, 60%))',
          opacity: deleteOpacity,
        }}
      >
        <motion.div style={{ scale: deleteScale }}>
          <Trash2 className="w-5 h-5 text-white" />
        </motion.div>
      </motion.div>

      {/* Swipeable row */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -120, right: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        style={{ 
          x, 
          opacity: rowOpacity,
          background: 'linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.02))',
        }}
        initial={{ opacity: 0, y: -6 }}
        animate={
          isDeleting 
            ? { opacity: 0, x: -200, scale: 0.9 } 
            : isCompleting 
              ? { opacity: 0, y: 8, scale: 0.98 } 
              : { opacity: 1, y: 0 }
        }
        exit={{ opacity: 0, x: -100, scale: 0.95 }}
        transition={{ duration: 0.24 }}
        className="flex items-center gap-4 p-3 rounded-xl cursor-grab active:cursor-grabbing"
      >
        <motion.button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleCompleteTap();
          }}
          className="flex items-center justify-center"
          style={{ width: '22px', height: '22px', borderRadius: 999, border: '2px solid rgba(255,255,255,0.18)', background: habit.progress >= 100 ? accent : 'transparent' }}
          whileTap={{ scale: 0.95 }}
        >
          {habit.progress >= 100 && <Check className="w-3 h-3 text-white" />}
        </motion.button>

        <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: `linear-gradient(135deg, ${accent}, rgba(0,0,0,0.12))`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>
          <span className="text-2xl">{habit.icon}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-[var(--text-primary)] truncate">{habit.title}</span>
            <span className="text-xs font-medium text-[var(--text-secondary)] ml-2 px-2 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>{habit.progress}%</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex gap-2" onPointerDown={() => setIsDragging(true)} onPointerUp={() => setIsDragging(false)} onPointerLeave={() => setIsDragging(false)}>
              {Array.from({ length: 5 }).map((_, i) => {
                const filled = i < pipCount || (isDragging && hoverIndex !== null && i <= hoverIndex);
                return (
                  <motion.button
                    key={i}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handlePipTap(i);
                    }}
                    onPointerEnter={() => { if (isDragging) setHoverIndex(i); }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-full"
                    style={{ width: '22px', height: '8px', borderRadius: 999, background: filled ? accent : 'rgba(255,255,255,0.10)', boxShadow: filled ? `0 0 10px ${accent}66` : 'none' }}
                  />
                );
              })}
            </div>
            <div className="text-xs text-[var(--text-muted)] ml-3">Swipe left to delete</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
