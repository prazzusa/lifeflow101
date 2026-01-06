import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Calendar, CheckCircle2, Dumbbell, Apple, Scale, Lightbulb,
  ArrowRight
} from "lucide-react";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { InteractiveTour } from "@/components/InteractiveTour";

const featureCards = [
  {
    icon: Dumbbell,
    title: "Log a Workout",
    description: "Track your workouts to stay motivated.",
    iconColor: "text-success",
    route: "/fitness/log-workout"
  },
  {
    icon: Apple,
    title: "Track Your Nutrition",
    description: "Log your meals to understand your diet.",
    iconColor: "text-warning",
    route: "/fitness/log-food"
  },
  {
    icon: Scale,
    title: "Record Your Weight",
    description: "Keep track of your weight changes.",
    iconColor: "text-accent",
    route: "/fitness/log-weight"
  },
  {
    icon: Lightbulb,
    title: "Reflect on Your Day",
    description: "Log reflections to better understand your mood.",
    iconColor: "text-warning",
    route: "/reflect"
  },
];

// Generate random star positions
const generateStars = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 2 + 1,
    delay: Math.random() * 2,
  }));
};

const stars = generateStars(30);

export function NewUserWelcomeScreen() {
  const navigate = useNavigate();
  const [isTourOpen, setIsTourOpen] = useState(false);

  const handleAddFirstHabit = () => {
    navigate("/add-habit");
  };

  const handleFeatureClick = (route: string) => {
    navigate(route);
  };

  const handleTakeTour = () => {
    // Set flag to trigger tour on HomePage
    localStorage.setItem("lifeflow_start_tour", "true");
    navigate("/");
  };

  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        {/* Space-themed background with stars and nebulae */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a1a] via-[#1a0a2e] to-[#0a0a1a]" />
        
        {/* Nebula effects - purple and blue gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-gradient-radial from-primary/20 via-primary/5 to-transparent blur-3xl opacity-60" />
        <div className="absolute bottom-1/4 right-0 w-[600px] h-[600px] rounded-full bg-gradient-radial from-accent/15 via-accent/5 to-transparent blur-3xl opacity-50" />
        <div className="absolute top-1/3 left-0 w-[500px] h-[500px] rounded-full bg-gradient-radial from-blue-500/10 via-transparent to-transparent blur-3xl opacity-40" />
        
        {/* Animated stars in background */}
        {stars.map((star) => (
          <motion.div
            key={star.id}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
            }}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
              delay: star.delay,
            }}
          />
        ))}

        <MobileContent className="relative z-10 pb-28">
          {/* Welcome Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8 pt-6"
          >
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome! Let's get you started.
            </h1>
            <p className="text-white/70 text-base">
              Explore the app and start building helpful habits.
            </p>
          </motion.div>

          {/* Habit Setting Block - Translucent with stars visible */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            className="relative overflow-hidden rounded-3xl p-6 mb-6"
            style={{
              background: "rgba(20, 15, 35, 0.4)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(139, 92, 246, 0.2)",
            }}
          >
            {/* Stars scattered inside the card */}
            <div className="absolute inset-0 opacity-40">
              {Array.from({ length: 15 }, (_, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-1 bg-white rounded-full"
                  style={{
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                  }}
                />
              ))}
            </div>

            <div className="relative z-10">
              {/* Glowing Blue Calendar Icon with Checkmark */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center"
              >
                {/* Outer glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/40 to-blue-500/30 rounded-2xl blur-2xl animate-pulse" />
                
                {/* Icon container with blue glow */}
                <div 
                  className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, rgba(59, 130, 246, 0.3), rgba(139, 92, 246, 0.2))",
                    border: "2px solid rgba(59, 130, 246, 0.5)",
                    boxShadow: "0 0 30px rgba(59, 130, 246, 0.4), inset 0 0 20px rgba(59, 130, 246, 0.2)",
                  }}
                >
                  <Calendar className="w-10 h-10 text-blue-400" style={{ filter: "drop-shadow(0 0 8px rgba(59, 130, 246, 0.8))" }} />
                  
                  {/* White checkmark badge */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.6, type: "spring", stiffness: 300 }}
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white flex items-center justify-center border-2 border-[#0a0a1a] shadow-lg"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#0a0a1a]" />
                  </motion.div>
                </div>
              </motion.div>

              {/* Text Content */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-center mb-6"
              >
                <h2 className="text-2xl font-bold text-white mb-2">
                  Let's start by setting a few habits.
                </h2>
                <p className="text-white/60 text-sm">
                  Start small. You can always add more later.
                </p>
              </motion.div>

              {/* Purple Add Habit Button */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                onClick={handleAddFirstHabit}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 px-6 rounded-2xl text-white text-base font-semibold flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl transition-all"
                style={{
                  background: "linear-gradient(135deg, hsl(263, 70%, 50%), hsl(280, 70%, 55%))",
                  boxShadow: "0 8px 32px rgba(139, 92, 246, 0.4)",
                }}
              >
                + Add Your First Habit
              </motion.button>
            </div>
          </motion.div>

          {/* Activity Cards - Translucent */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="space-y-3 mb-6"
          >
            {featureCards.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <motion.button
                  key={feature.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  onClick={() => handleFeatureClick(feature.route)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full p-4 rounded-2xl flex items-center gap-4 transition-all"
                  style={{
                    background: "rgba(20, 15, 35, 0.3)",
                    backdropFilter: "blur(15px)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                  }}
                >
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0`}
                    style={{
                      background: feature.iconColor === "text-success" 
                        ? "rgba(34, 197, 94, 0.2)"
                        : feature.iconColor === "text-warning"
                        ? "rgba(251, 146, 60, 0.2)"
                        : "rgba(139, 92, 246, 0.2)",
                    }}
                  >
                    <IconComponent className={`w-6 h-6 ${feature.iconColor}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 text-left min-w-0">
                    <h3 className="text-base font-semibold text-white mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-white/60">
                      {feature.description}
                    </p>
                  </div>

                  {/* Arrow */}
                  <ArrowRight className="w-5 h-5 text-white/40 flex-shrink-0" />
                </motion.button>
              );
            })}
          </motion.div>

          {/* Help Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="flex items-center justify-between"
          >
            <span className="text-sm text-white/60">
              Need help getting around?
            </span>
            <motion.button
              onClick={handleTakeTour}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 rounded-full text-white text-sm font-medium flex items-center gap-2 shadow-lg"
              style={{
                background: "linear-gradient(135deg, hsl(263, 70%, 50%), hsl(280, 70%, 55%))",
                boxShadow: "0 4px 16px rgba(139, 92, 246, 0.3)",
              }}
            >
              Take a Tour
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        </MobileContent>

        <BottomNav />
      </div>
      <InteractiveTour isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} />
    </MobileLayout>
  );
}
