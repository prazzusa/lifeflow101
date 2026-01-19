import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Flame, Trophy, Star, Crown } from "lucide-react";

interface StreakCelebrationProps {
  streak: number;
  onClose: () => void;
}

const MILESTONES = [7, 30, 100] as const;
type Milestone = (typeof MILESTONES)[number];

const milestoneConfig: Record<Milestone, { 
  icon: typeof Flame; 
  title: string; 
  subtitle: string;
  gradient: string;
  particleColors: string[];
}> = {
  7: {
    icon: Flame,
    title: "1 Week Streak! 🔥",
    subtitle: "You've built a powerful habit. Keep the momentum going!",
    gradient: "from-orange-500 to-amber-500",
    particleColors: ["#f97316", "#f59e0b", "#eab308"],
  },
  30: {
    icon: Trophy,
    title: "30 Day Champion! 🏆",
    subtitle: "One month of consistency. You're unstoppable!",
    gradient: "from-violet-500 to-purple-500",
    particleColors: ["#8b5cf6", "#a855f7", "#c084fc"],
  },
  100: {
    icon: Crown,
    title: "100 Day Legend! 👑",
    subtitle: "You've achieved something extraordinary. True dedication!",
    gradient: "from-yellow-400 to-amber-500",
    particleColors: ["#fbbf24", "#f59e0b", "#fcd34d"],
  },
};

function getMilestoneForStreak(streak: number): Milestone | null {
  if (MILESTONES.includes(streak as Milestone)) {
    return streak as Milestone;
  }
  return null;
}

function fireConfetti(colors: string[]) {
  const count = 200;
  const defaults = {
    origin: { y: 0.7 },
    colors,
  };

  function fire(particleRatio: number, opts: confetti.Options) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  }

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
  });

  fire(0.2, {
    spread: 60,
  });

  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
}

export default function StreakCelebration({ streak, onClose }: StreakCelebrationProps) {
  const [isVisible, setIsVisible] = useState(false);
  const milestone = getMilestoneForStreak(streak);

  useEffect(() => {
    if (milestone) {
      setIsVisible(true);
      const config = milestoneConfig[milestone];
      
      // Fire confetti with a slight delay for dramatic effect
      const timer = setTimeout(() => {
        fireConfetti(config.particleColors);
        
        // Fire again for more impact
        setTimeout(() => fireConfetti(config.particleColors), 200);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [milestone]);

  if (!milestone) return null;

  const config = milestoneConfig[milestone];
  const Icon = config.icon;

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          onClick={handleClose}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-sm"
          >
            <div className="rounded-3xl bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-xl border border-white/10 p-8 text-center overflow-hidden">
              {/* Glow effect */}
              <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-10 blur-3xl`} />
              
              {/* Icon */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: "spring", damping: 10, stiffness: 200 }}
                className={`relative mx-auto w-24 h-24 rounded-full bg-gradient-to-br ${config.gradient} flex items-center justify-center mb-6 shadow-lg`}
              >
                <Icon className="w-12 h-12 text-white" />
                
                {/* Animated stars */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0"
                >
                  {[0, 72, 144, 216, 288].map((deg, i) => (
                    <Star
                      key={i}
                      className="absolute w-4 h-4 text-yellow-300 fill-yellow-300"
                      style={{
                        top: "50%",
                        left: "50%",
                        transform: `rotate(${deg}deg) translateY(-48px) translateX(-50%)`,
                      }}
                    />
                  ))}
                </motion.div>
              </motion.div>

              {/* Streak number */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring", damping: 12 }}
                className="relative"
              >
                <div className={`text-6xl font-bold bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent`}>
                  {streak}
                </div>
                <div className="text-sm text-white/60 uppercase tracking-wider mt-1">
                  Days
                </div>
              </motion.div>

              {/* Title & Subtitle */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-6 relative"
              >
                <h2 className="text-xl font-bold text-white mb-2">
                  {config.title}
                </h2>
                <p className="text-white/70 text-sm leading-relaxed">
                  {config.subtitle}
                </p>
              </motion.div>

              {/* Close button */}
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                onClick={handleClose}
                className={`mt-8 w-full py-3 px-6 rounded-xl bg-gradient-to-r ${config.gradient} text-white font-semibold shadow-lg active:scale-95 transition-transform`}
              >
                Keep Going! 🚀
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { getMilestoneForStreak, MILESTONES };
