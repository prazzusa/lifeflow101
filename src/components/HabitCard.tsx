import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { useState } from "react";

interface HabitCardProps {
  id: string;
  title: string;
  icon: string;
  category: "personal" | "professional" | "fitness" | "financial";
  completed: boolean;
  onToggle: (id: string) => void;
}

const categoryColors = {
  personal: "bg-habits/10 text-habits",
  professional: "bg-focus/10 text-focus",
  fitness: "bg-fitness/10 text-fitness",
  financial: "bg-finance/10 text-finance",
};

const checkColors = {
  personal: "bg-habits",
  professional: "bg-focus",
  fitness: "bg-fitness",
  financial: "bg-finance",
};

export function HabitCard({ id, title, icon, category, completed, onToggle }: HabitCardProps) {
  const [showSuccess, setShowSuccess] = useState(false);

  const handleToggle = () => {
    if (!completed) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1500);
    }
    onToggle(id);
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-card rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-all duration-300 ${
          completed ? "opacity-60" : "hover:scale-[1.02]"
        }`}
        onClick={handleToggle}
        whileTap={{ scale: 0.98 }}
      >
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${categoryColors[category]}`}>
          {icon}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className={`text-body font-medium ${completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
            {title}
          </h3>
          <p className="text-micro text-muted-foreground capitalize">{category}</p>
        </div>

        <motion.div 
          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
            completed 
              ? `${checkColors[category]} border-transparent` 
              : "border-muted-foreground/30"
          }`}
          whileTap={{ scale: 0.9 }}
        >
          <AnimatePresence>
            {completed && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                <Check className="w-4 h-4 text-card" strokeWidth={3} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Success overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="glass-elevated rounded-3xl p-8 text-center max-w-[280px]"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 400 }}
                className={`w-16 h-16 rounded-full ${checkColors[category]} mx-auto flex items-center justify-center mb-4`}
              >
                <Check className="w-8 h-8 text-card" strokeWidth={3} />
              </motion.div>
              <h2 className="text-title text-foreground mb-2">Nice work!</h2>
              <p className="text-body text-muted-foreground">You showed up today.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}