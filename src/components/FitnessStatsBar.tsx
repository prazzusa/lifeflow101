import { motion } from "framer-motion";
import { Flame, Clock, Footprints } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

interface Stat {
  icon: React.ReactNode;
  label: string;
  value: number;
  unit: string;
  color: string;
}

export function FitnessStatsBar() {
  const navigate = useNavigate();
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    setAnimated(true);
  }, []);

  const stats: Stat[] = [
    {
      icon: <Flame className="w-4 h-4" />,
      label: "Calories",
      value: 324,
      unit: "kcal",
      color: "hsl(var(--stats-calories))",
    },
    {
      icon: <Clock className="w-4 h-4" />,
      label: "Active",
      value: 42,
      unit: "min",
      color: "hsl(var(--stats-active))",
    },
    {
      icon: <Footprints className="w-4 h-4" />,
      label: "Steps",
      value: 6840,
      unit: "",
      color: "hsl(var(--stats-steps))",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-card/85 backdrop-blur-xl rounded-2xl p-3 shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
    >
      <div className="grid grid-cols-3 gap-2">
        {stats.map((stat, index) => (
          <motion.button
            key={stat.label}
            onClick={() => navigate("/fitness")}
            className="flex flex-col items-center gap-1 p-2 rounded-xl transition-all hover:bg-muted/50 active:scale-95"
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 + index * 0.1 }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${stat.color}20`, color: stat.color }}
            >
              {stat.icon}
            </div>
            <span className="text-lg font-semibold text-foreground">
              <CountUp value={stat.value} animated={animated} />
            </span>
            <span className="text-xs text-muted-foreground">
              {stat.unit} {stat.label}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

function CountUp({ value, animated }: { value: number; animated: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!animated) return;
    
    const duration = 1000;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value, animated]);

  return <>{count.toLocaleString()}</>;
}
