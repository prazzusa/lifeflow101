import { motion } from "framer-motion";
import { Sparkles, Dumbbell, Moon, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface GuidanceCardProps {
  type: "habits" | "fitness" | "reflection";
  show: boolean;
}

const guidanceContent = {
  habits: {
    icon: Sparkles,
    title: "Start with one habit",
    description: "Most people start with 1-2 habits. Small wins build momentum.",
    action: "Add your first habit",
    actionPath: "/add-habit",
    gradient: "from-primary/20 to-primary/5",
    iconColor: "text-primary",
  },
  fitness: {
    icon: Dumbbell,
    title: "Log your first workout",
    description: "Even a short walk counts. Start tracking to see your progress.",
    action: "Log a workout",
    actionPath: "/fitness/log-workout",
    gradient: "from-success/20 to-success/5",
    iconColor: "text-success",
  },
  reflection: {
    icon: Moon,
    title: "Reflect on your day",
    description: "A few words can help you understand patterns and grow.",
    action: "Start reflecting",
    actionPath: "/reflect",
    gradient: "from-warning/20 to-warning/5",
    iconColor: "text-warning",
  },
};

export function GuidanceCard({ type, show }: GuidanceCardProps) {
  const navigate = useNavigate();
  const content = guidanceContent[type];
  const Icon = content.icon;

  if (!show) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`p-5 rounded-2xl bg-gradient-to-br ${content.gradient} border border-border/30`}
    >
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl bg-card flex items-center justify-center shrink-0`}>
          <Icon className={`w-5 h-5 ${content.iconColor}`} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-foreground mb-1">{content.title}</h3>
          <p className="text-sm text-muted-foreground mb-3">{content.description}</p>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(content.actionPath)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Plus className="w-4 h-4" />
            {content.action}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
