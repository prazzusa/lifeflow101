import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Heart, Target, Zap, Moon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";

export default function WelcomePage() {
  const navigate = useNavigate();

  const floatingIcons = [
    { Icon: Heart, color: "text-pink-400", delay: 0, x: "15%", y: "20%" },
    { Icon: Target, color: "text-blue-400", delay: 0.5, x: "80%", y: "15%" },
    { Icon: Zap, color: "text-yellow-400", delay: 1, x: "10%", y: "45%" },
    { Icon: Moon, color: "text-purple-400", delay: 1.5, x: "85%", y: "40%" },
  ];

  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        {/* Gradient background layers */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-gradient-radial from-primary/20 via-primary/5 to-transparent blur-3xl" />
        <div className="absolute bottom-1/3 right-0 w-[400px] h-[400px] rounded-full bg-gradient-radial from-success/10 via-transparent to-transparent blur-3xl" />

        {/* Floating icons */}
        {floatingIcons.map(({ Icon, color, delay, x, y }, index) => (
          <motion.div
            key={index}
            className={`absolute ${color} opacity-30`}
            style={{ left: x, top: y }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: 0.3, 
              scale: 1,
              y: [0, -10, 0],
            }}
            transition={{ 
              delay,
              y: { duration: 3, repeat: Infinity, ease: "easeInOut" }
            }}
          >
            <Icon className="w-8 h-8" />
          </motion.div>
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
          <div className="flex-1 flex flex-col justify-center -mt-10">
            {/* Illustration area */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="relative mb-10"
            >
              {/* Concentric rings animation */}
              <div className="relative w-56 h-56 mx-auto">
                {[0, 1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-full border-2"
                    style={{
                      borderColor: `hsl(var(--primary) / ${0.4 - i * 0.08})`,
                      inset: `${i * 16}px`,
                    }}
                    animate={{ 
                      scale: [1, 1.05, 1],
                      opacity: [0.4 - i * 0.08, 0.6 - i * 0.08, 0.4 - i * 0.08],
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity, 
                      delay: i * 0.3,
                      ease: "easeInOut"
                    }}
                  />
                ))}
                
                {/* Center glow */}
                <motion.div
                  className="absolute inset-0 flex items-center justify-center"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <div className="w-20 h-20 rounded-full gradient-primary shadow-2xl flex items-center justify-center">
                    <Sparkles className="w-10 h-10 text-primary-foreground" />
                  </div>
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
                Build the life you want—<br />
                <span className="text-primary">one habit at a time.</span>
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-sm mx-auto">
                Fitness, focus, and consistency—designed around your real life.
              </p>
            </motion.div>
          </div>

          {/* Feature highlights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex justify-center gap-6 mb-8"
          >
            {[
              { label: "Habits", color: "bg-habits/20 text-habits" },
              { label: "Fitness", color: "bg-fitness/20 text-fitness" },
              { label: "Finance", color: "bg-finance/20 text-finance" },
            ].map((item) => (
              <div
                key={item.label}
                className={`px-4 py-2 rounded-full ${item.color} text-sm font-medium`}
              >
                {item.label}
              </div>
            ))}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            <button
              onClick={() => navigate("/onboarding")}
              className="w-full py-4 px-6 rounded-2xl gradient-primary text-primary-foreground text-lg font-semibold flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl transition-all active:scale-[0.98]"
            >
              Begin My Journey
              <ArrowRight className="w-5 h-5" />
            </button>
            
            <p className="text-center text-sm text-muted-foreground mt-4">
              Takes about 2 minutes • Personalized just for you
            </p>
          </motion.div>
        </div>
      </div>
    </MobileLayout>
  );
}
