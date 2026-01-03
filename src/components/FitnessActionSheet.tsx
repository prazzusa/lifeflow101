import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, Apple, Scale, Lightbulb, ChevronRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface FitnessActionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const actions = [
  {
    id: "workout",
    icon: Dumbbell,
    label: "Log Workout",
    bgColor: "bg-fitness-workout/10",
    iconColor: "text-fitness-workout",
    path: "/fitness/log-workout",
  },
  {
    id: "food",
    icon: Apple,
    label: "Log Food",
    bgColor: "bg-success/10",
    iconColor: "text-success",
    path: "/fitness/log-food",
  },
  {
    id: "weight",
    icon: Scale,
    label: "Log Weight",
    bgColor: "bg-fitness-weight/10",
    iconColor: "text-fitness-weight",
    path: "/fitness/log-weight",
  },
  {
    id: "insight",
    icon: Lightbulb,
    label: "View Insight",
    bgColor: "bg-gradient-to-r from-warning to-destructive",
    iconColor: "text-white",
    isGradient: true,
    path: "/fitness",
  },
];

export function FitnessActionSheet({ open, onOpenChange }: FitnessActionSheetProps) {
  const navigate = useNavigate();

  const handleActionTap = (path: string) => {
    onOpenChange(false);
    setTimeout(() => {
      navigate(path);
    }, 220);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        side="bottom" 
        className="rounded-t-[28px] px-5 pb-8 pt-3 border-0 bg-gradient-to-b from-white to-secondary/30 dark:from-card dark:to-secondary/20"
      >
        {/* Grab Handle */}
        <div className="flex justify-center mb-4">
          <div className="w-10 h-[5px] rounded-full bg-primary/30" />
        </div>

        <SheetHeader className="mb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.12 }}
          >
            <SheetTitle className="text-center text-lg font-semibold text-foreground">
              What do you want to do?
            </SheetTitle>
          </motion.div>
        </SheetHeader>

        {/* Action Rows */}
        <div className="space-y-3">
          <AnimatePresence>
            {actions.map((action, index) => {
              const Icon = action.icon;
              return (
                <motion.button
                  key={action.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    delay: index * 0.05, 
                    duration: 0.2,
                    ease: "easeOut"
                  }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleActionTap(action.path)}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/70 dark:bg-card/70 hover:bg-white dark:hover:bg-card border border-border/50 shadow-sm transition-colors duration-150 min-h-[60px]"
                >
                  {/* Icon Container */}
                  <div 
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      action.isGradient 
                        ? "bg-gradient-to-br from-warning to-pink-500" 
                        : action.bgColor
                    }`}
                  >
                    <Icon 
                      className={`w-5 h-5 ${action.iconColor}`} 
                    />
                  </div>

                  {/* Label */}
                  <span className="flex-1 text-left text-base font-medium text-foreground">
                    {action.label}
                  </span>

                  {/* Chevron */}
                  <ChevronRight className="w-5 h-5 text-muted-foreground/60" />
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Cancel Button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onOpenChange(false)}
          className="w-full mt-5 py-3.5 rounded-[14px] bg-primary/10 text-primary font-medium text-base hover:bg-primary/20 transition-colors duration-150"
        >
          Cancel
        </motion.button>
      </SheetContent>
    </Sheet>
  );
}
