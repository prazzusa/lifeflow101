import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Sun, Leaf, Mountain } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";

export default function WelcomePage() {
  const navigate = useNavigate();

  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        {/* Gradient background layers */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/8 via-background to-background" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-gradient-radial from-primary/15 via-primary/5 to-transparent blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] rounded-full bg-gradient-radial from-success/10 via-transparent to-transparent blur-3xl" />

        {/* Animated particles/seeds floating up */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-primary/20"
            style={{ 
              left: `${15 + i * 15}%`, 
              bottom: `${10 + (i % 3) * 5}%` 
            }}
            animate={{ 
              y: [0, -100, -200],
              opacity: [0, 0.6, 0],
              scale: [0.5, 1, 0.5],
            }}
            transition={{ 
              duration: 4 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.8,
              ease: "easeOut"
            }}
          />
        ))}

        {/* Content */}
        <div className="relative z-10 flex flex-col flex-1 px-8 py-12">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">LifeFlow</span>
          </motion.div>

          {/* Main content */}
          <div className="flex-1 flex flex-col justify-center -mt-6">
            {/* Hero illustration - Growing plant metaphor */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="relative mb-10"
            >
              <div className="relative w-48 h-48 mx-auto">
                {/* Sun glow */}
                <motion.div
                  className="absolute -top-4 right-2"
                  animate={{ 
                    scale: [1, 1.1, 1],
                    opacity: [0.8, 1, 0.8],
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Sun className="w-12 h-12 text-warning/60" />
                </motion.div>

                {/* Ground/base */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  className="absolute bottom-8 left-1/2 -translate-x-1/2 w-32 h-3 rounded-full bg-muted/50"
                />

                {/* Growing stem */}
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 80 }}
                  transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
                  className="absolute bottom-11 left-1/2 -translate-x-1/2 w-1.5 rounded-full bg-gradient-to-t from-success/80 to-success/40 origin-bottom"
                />

                {/* Leaves appearing */}
                <motion.div
                  initial={{ opacity: 0, x: -10, rotate: -30 }}
                  animate={{ opacity: 1, x: 0, rotate: 0 }}
                  transition={{ delay: 1.4, duration: 0.4 }}
                  className="absolute bottom-20 left-[calc(50%-20px)]"
                >
                  <Leaf className="w-6 h-6 text-success/70 -rotate-45" />
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, x: 10, rotate: 30 }}
                  animate={{ opacity: 1, x: 0, rotate: 0 }}
                  transition={{ delay: 1.5, duration: 0.4 }}
                  className="absolute bottom-24 right-[calc(50%-20px)]"
                >
                  <Leaf className="w-6 h-6 text-success/70 rotate-45" />
                </motion.div>

                {/* Blooming flower/spark at top */}
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 1.6, type: "spring", stiffness: 200 }}
                  className="absolute bottom-[92px] left-1/2 -translate-x-1/2"
                >
                  <div className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center shadow-lg">
                    <Sparkles className="w-7 h-7 text-primary-foreground" />
                  </div>
                </motion.div>

                {/* Mountain silhouette for journey metaphor */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.15 }}
                  transition={{ delay: 0.5 }}
                  className="absolute bottom-6 left-0 right-0 flex justify-center gap-1"
                >
                  <Mountain className="w-16 h-16 text-muted-foreground" />
                  <Mountain className="w-12 h-12 text-muted-foreground mt-4" />
                </motion.div>
              </div>
            </motion.div>

            {/* Title & Subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-center"
            >
              <h1 className="text-3xl font-bold text-foreground mb-4 leading-tight">
                Small steps today,<br />
                <span className="text-primary">big changes tomorrow.</span>
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-sm mx-auto">
                Every lasting transformation starts with a single moment of intention. 
                This is yours.
              </p>
            </motion.div>

            {/* Progress journey visualization */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="mt-10 px-4"
            >
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1 + i * 0.1 }}
                    className={`rounded-full ${
                      i === 1 
                        ? "w-3 h-3 bg-primary" 
                        : "w-2 h-2 bg-muted-foreground/30"
                    }`}
                  />
                ))}
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.6 }}
                  className="ml-3 text-sm text-muted-foreground"
                >
                  Your journey begins
                </motion.span>
              </div>
            </motion.div>
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            <button
              onClick={() => navigate("/onboarding")}
              className="w-full py-4 px-6 rounded-2xl gradient-primary text-primary-foreground text-lg font-semibold flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl transition-all active:scale-[0.98]"
            >
              Begin Your Journey
              <ArrowRight className="w-5 h-5" />
            </button>
            
            <p className="text-center text-sm text-muted-foreground mt-4">
              No pressure. No judgment. Just progress.
            </p>
          </motion.div>
        </div>
      </div>
    </MobileLayout>
  );
}
