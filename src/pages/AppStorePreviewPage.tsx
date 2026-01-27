import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Target, Calendar, CheckCircle2, TrendingUp, Sparkles, 
  Heart, Brain, Flame, Trophy, Star, ArrowRight 
} from "lucide-react";

interface FeatureSlide {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  gradient: string;
  features: string[];
  mockData?: React.ReactNode;
}

const slides: FeatureSlide[] = [
  {
    id: "habits",
    title: "Build Better Habits",
    subtitle: "Track daily habits with beautiful, intuitive cards",
    icon: <CheckCircle2 className="w-12 h-12" />,
    gradient: "from-[#10B981] to-[#34D399]",
    features: ["One-tap completion", "Progress tracking", "Visual streaks"],
    mockData: (
      <div className="space-y-3 mt-6">
        {[
          { icon: "🧘", title: "Morning Meditation", completed: true },
          { icon: "💧", title: "Drink 8 glasses of water", completed: true },
          { icon: "📚", title: "Read for 30 minutes", completed: false },
        ].map((habit, i) => (
          <motion.div
            key={habit.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.15 }}
            className="flex items-center gap-4 p-4 rounded-2xl bg-white/10 backdrop-blur-sm"
          >
            <span className="text-2xl">{habit.icon}</span>
            <span className="flex-1 text-white font-medium">{habit.title}</span>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 + i * 0.15, type: "spring" }}
              className={`w-6 h-6 rounded-full flex items-center justify-center ${
                habit.completed ? "bg-green-400" : "border-2 border-white/30"
              }`}
            >
              {habit.completed && <CheckCircle2 className="w-4 h-4 text-white" />}
            </motion.div>
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    id: "checkin",
    title: "Daily Check-ins",
    subtitle: "Reflect on your mood in just 10 seconds",
    icon: <Heart className="w-12 h-12" />,
    gradient: "from-[#F97316] to-[#FBBF24]",
    features: ["Quick mood logging", "Energy tracking", "Voice reflections"],
    mockData: (
      <div className="mt-6 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-7xl mb-4"
        >
          😊
        </motion.div>
        <div className="flex justify-center gap-3 mb-6">
          {["😔", "😐", "🙂", "😊", "🤩"].map((emoji, i) => (
            <motion.button
              key={emoji}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: i === 3 ? 1.2 : 1, opacity: 1 }}
              transition={{ delay: 0.4 + i * 0.1, type: "spring" }}
              className={`text-3xl p-2 rounded-full ${
                i === 3 ? "bg-white/20 ring-2 ring-white" : ""
              }`}
            >
              {emoji}
            </motion.button>
          ))}
        </div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-wrap justify-center gap-2"
        >
          {["Focused", "Energized", "Calm"].map((tag) => (
            <span key={tag} className="px-3 py-1 rounded-full bg-white/20 text-white text-sm">
              {tag}
            </span>
          ))}
        </motion.div>
      </div>
    ),
  },
  {
    id: "goals",
    title: "Set & Achieve Goals",
    subtitle: "Weekly, monthly, and yearly objectives",
    icon: <Target className="w-12 h-12" />,
    gradient: "from-[#6D5DF6] to-[#4F8BFF]",
    features: ["Visual progress bars", "Category tracking", "Smart reminders"],
    mockData: (
      <div className="space-y-4 mt-6">
        {[
          { title: "Run 50 miles", progress: 72, category: "Fitness" },
          { title: "Read 4 books", progress: 50, category: "Personal" },
          { title: "Save $1000", progress: 85, category: "Finance" },
        ].map((goal, i) => (
          <motion.div
            key={goal.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.15 }}
            className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-white font-medium">{goal.title}</span>
              <span className="text-white/70 text-sm">{goal.progress}%</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${goal.progress}%` }}
                transition={{ delay: 0.5 + i * 0.15, duration: 0.8 }}
                className="h-full bg-white rounded-full"
              />
            </div>
          </motion.div>
        ))}
      </div>
    ),
  },
  {
    id: "insights",
    title: "Powerful Insights",
    subtitle: "Understand your patterns and progress",
    icon: <TrendingUp className="w-12 h-12" />,
    gradient: "from-[#EC4899] to-[#F472B6]",
    features: ["Mood trends", "Habit analytics", "Weekly reports"],
    mockData: (
      <div className="mt-6">
        <div className="flex items-end justify-center gap-2 h-32">
          {[40, 65, 55, 80, 70, 90, 85].map((height, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ delay: 0.3 + i * 0.1, type: "spring" }}
              className="w-8 bg-white/30 rounded-t-lg relative"
            >
              {i === 5 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1 }}
                  className="absolute -top-6 left-1/2 -translate-x-1/2"
                >
                  <Star className="w-5 h-5 text-yellow-300 fill-yellow-300" />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-white/60 text-xs">
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
          <span>Sun</span>
        </div>
      </div>
    ),
  },
  {
    id: "streaks",
    title: "Stay Motivated",
    subtitle: "Build streaks and earn achievements",
    icon: <Flame className="w-12 h-12" />,
    gradient: "from-[#EF4444] to-[#F97316]",
    features: ["Daily streaks", "Badges & rewards", "Personal records"],
    mockData: (
      <div className="mt-6 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.3 }}
          className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-white/20 mb-4"
        >
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-4xl font-bold text-white"
            >
              21
            </motion.div>
            <div className="text-white/70 text-sm">day streak</div>
          </div>
        </motion.div>
        <div className="flex justify-center gap-4 mt-4">
          {["🏆", "⭐", "🎯", "💪"].map((badge, i) => (
            <motion.div
              key={badge}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.7 + i * 0.1, type: "spring" }}
              className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-2xl"
            >
              {badge}
            </motion.div>
          ))}
        </div>
      </div>
    ),
  },
];

export default function AppStorePreviewPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const slide = slides[currentSlide];

  return (
    <div className="min-h-screen bg-[#0B0F1A] overflow-hidden">
      {/* Background gradient */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className={`absolute inset-0 bg-gradient-to-br ${slide.gradient} opacity-20`}
        />
      </AnimatePresence>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-white/10"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              y: [null, -20, 20],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen px-6 pt-safe-top pb-8">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-6"
        >
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] bg-clip-text text-transparent">
            GOALS360
          </h1>
          <p className="text-white/50 text-sm">Your Personal Growth Companion</p>
        </motion.div>

        {/* Slide content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col"
          >
            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.1 }}
              className={`mx-auto p-4 rounded-3xl bg-gradient-to-br ${slide.gradient} text-white mb-6`}
            >
              {slide.icon}
            </motion.div>

            {/* Title */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-bold text-white text-center mb-2"
            >
              {slide.title}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-white/70 text-center mb-4"
            >
              {slide.subtitle}
            </motion.p>

            {/* Feature pills */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap justify-center gap-2 mb-4"
            >
              {slide.features.map((feature, i) => (
                <span
                  key={feature}
                  className={`px-3 py-1 rounded-full text-sm text-white bg-gradient-to-r ${slide.gradient}`}
                >
                  {feature}
                </span>
              ))}
            </motion.div>

            {/* Mock data visualization */}
            <div className="flex-1 flex items-center justify-center">
              <div className="w-full max-w-sm">{slide.mockData}</div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Slide indicators */}
        <div className="flex justify-center gap-2 mt-6">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => {
                setCurrentSlide(i);
                setAutoPlay(false);
              }}
              className={`w-2 h-2 rounded-full transition-all ${
                i === currentSlide
                  ? `w-6 bg-gradient-to-r ${slide.gradient}`
                  : "bg-white/30"
              }`}
            />
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6"
        >
          <button
            className={`w-full py-4 rounded-2xl bg-gradient-to-r ${slide.gradient} text-white font-semibold flex items-center justify-center gap-2`}
          >
            Start Your Journey
            <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
