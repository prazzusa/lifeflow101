import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, Apple, Scale, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Drawer } from "vaul";

interface FitnessActionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const actions = [
  {
    id: "workout",
    icon: Dumbbell,
    label: "Log Workout",
    subtitle: "Cardio or strength training",
    gradient: "from-fitness to-secondary",
    path: "/fitness/log-workout",
  },
  {
    id: "food",
    icon: Apple,
    label: "Log Food",
    subtitle: "Track your meals",
    gradient: "from-success to-secondary",
    path: "/fitness/log-food",
  },
  {
    id: "weight",
    icon: Scale,
    label: "Log Weight",
    subtitle: "Track your progress",
    gradient: "from-accent to-primary",
    path: "/fitness/log-weight",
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
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 rounded-t-[28px] bg-card border-t border-border/50 px-5 pb-8 pt-3 outline-none">
          {/* Grab Handle */}
          <div className="flex justify-center mb-5">
            <div className="w-10 h-[5px] rounded-full bg-muted-foreground/30" />
          </div>

          <Drawer.Title className="text-center text-lg font-semibold text-foreground mb-6">
            What would you like to log?
          </Drawer.Title>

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
                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-muted/50 hover:bg-muted border border-border/50 transition-colors duration-150"
                  >
                    {/* Icon Container */}
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shrink-0 shadow-lg`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>

                    {/* Label & Subtitle */}
                    <div className="flex-1 text-left">
                      <span className="text-base font-medium text-foreground block">
                        {action.label}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {action.subtitle}
                      </span>
                    </div>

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
            transition={{ delay: 0.2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onOpenChange(false)}
            className="w-full mt-5 py-3.5 rounded-[14px] bg-muted text-muted-foreground font-medium text-base hover:bg-muted/80 transition-colors duration-150"
          >
            Cancel
          </motion.button>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
