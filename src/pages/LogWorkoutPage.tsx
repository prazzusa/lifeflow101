import { motion } from "framer-motion";
import { Activity, Dumbbell, ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";

const workoutTypes = [
  {
    id: "cardio",
    title: "Cardio",
    subtitle: "Walking, running, cycling",
    icon: Activity,
    gradient: "from-[hsl(225,100%,65%)] to-[hsl(217,91%,68%)]",
    path: "/fitness/log-cardio",
  },
  {
    id: "strength",
    title: "Strength",
    subtitle: "Weights, reps, sets",
    icon: Dumbbell,
    gradient: "from-[hsl(258,90%,66%)] to-[hsl(258,82%,73%)]",
    path: "/fitness/log-strength",
  },
];

export default function LogWorkoutPage() {
  const navigate = useNavigate();

  const handleTypeSelect = (path: string) => {
    navigate(path);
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
          <h1 className="text-xl font-semibold text-foreground">Log Workout</h1>
        </div>
      </div>

      <MobileContent className="bg-gradient-to-b from-[hsl(226,100%,97%)] to-[hsl(210,40%,98%)] min-h-screen pt-8">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-muted-foreground mb-8 text-base"
        >
          What type of workout?
        </motion.p>

        <div className="space-y-4">
          {workoutTypes.map((type, index) => {
            const Icon = type.icon;
            return (
              <motion.button
                key={type.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3, ease: "easeOut" }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleTypeSelect(type.path)}
                className={`w-full p-6 rounded-3xl bg-gradient-to-br ${type.gradient} shadow-lg hover:shadow-xl transition-shadow duration-200`}
              >
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-xl font-semibold text-white">{type.title}</h3>
                    <p className="text-white/80 text-sm mt-0.5">{type.subtitle}</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </MobileContent>
    </MobileLayout>
  );
}
