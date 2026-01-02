import { motion } from "framer-motion";

interface LifeRingProps {
  habits: number;
  fitness: number;
  finance: number;
  focus: number;
  size?: number;
}

export function LifeRing({ habits, fitness, finance, focus, size = 200 }: LifeRingProps) {
  const strokeWidth = 12;
  const gap = 4;
  const rings = [
    { value: habits, color: "hsl(var(--ring-habits))", label: "Habits", radius: (size / 2) - strokeWidth },
    { value: fitness, color: "hsl(var(--ring-fitness))", label: "Fitness", radius: (size / 2) - (strokeWidth * 2) - gap },
    { value: finance, color: "hsl(var(--ring-finance))", label: "Finance", radius: (size / 2) - (strokeWidth * 3) - (gap * 2) },
    { value: focus, color: "hsl(var(--ring-focus))", label: "Focus", radius: (size / 2) - (strokeWidth * 4) - (gap * 3) },
  ];

  const center = size / 2;
  const totalProgress = Math.round((habits + fitness + finance + focus) / 4);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {rings.map((ring, index) => {
          const circumference = 2 * Math.PI * ring.radius;
          const progress = ring.value / 100;
          const offset = circumference * (1 - progress);

          return (
            <g key={ring.label}>
              {/* Background ring */}
              <circle
                cx={center}
                cy={center}
                r={ring.radius}
                fill="none"
                stroke="hsl(var(--muted))"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                opacity={0.3}
              />
              {/* Progress ring */}
              <motion.circle
                cx={center}
                cy={center}
                r={ring.radius}
                fill="none"
                stroke={ring.color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ 
                  duration: 1.2, 
                  delay: index * 0.15,
                  ease: [0.4, 0, 0.2, 1]
                }}
              />
            </g>
          );
        })}
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span 
          className="text-display font-bold text-foreground"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          {totalProgress}%
        </motion.span>
        <span className="text-caption text-muted-foreground">Today</span>
      </div>
    </div>
  );
}

export function LifeRingLegend() {
  const items = [
    { color: "bg-habits", label: "Habits" },
    { color: "bg-fitness", label: "Fitness" },
    { color: "bg-finance", label: "Finance" },
    { color: "bg-focus", label: "Focus" },
  ];

  return (
    <div className="flex justify-center gap-4 mt-4">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
          <span className="text-micro text-muted-foreground">{item.label}</span>
        </div>
      ))}
    </div>
  );
}