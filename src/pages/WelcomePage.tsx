import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";

export default function WelcomePage() {
  const navigate = useNavigate();

  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col px-8 py-12">
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-40 right-6 w-24 h-24 rounded-full bg-secondary/20 blur-2xl" />
        <div className="absolute bottom-32 left-1/4 w-40 h-40 rounded-full bg-success/10 blur-3xl" />

        {/* Logo area */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-2 mb-auto"
        >
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-title font-semibold text-foreground">LifeFlow</span>
        </motion.div>

        {/* Main content */}
        <div className="my-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="relative mb-12"
          >
            {/* Abstract rings illustration */}
            <div className="relative w-64 h-64 mx-auto">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0"
              >
                <div className="absolute inset-4 rounded-full border-4 border-habits/30" />
                <div className="absolute inset-10 rounded-full border-4 border-fitness/30" />
                <div className="absolute inset-16 rounded-full border-4 border-finance/30" />
                <div className="absolute inset-22 rounded-full border-4 border-focus/30" />
              </motion.div>
              
              {/* Center glow */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="w-20 h-20 rounded-full gradient-primary opacity-80 blur-sm"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <h1 className="text-display text-foreground mb-4 text-balance">
              All areas of life,<br />in one place
            </h1>
            <p className="text-body-lg text-muted-foreground text-balance max-w-xs mx-auto">
              A calm companion for your personal, professional, fitness, and financial goals.
            </p>
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-auto"
        >
          <button
            onClick={() => navigate("/onboarding")}
            className="w-full py-4 px-6 rounded-2xl gradient-primary text-primary-foreground text-body-lg font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-shadow"
          >
            Get Started
            <ArrowRight className="w-5 h-5" />
          </button>
          
          <p className="text-center text-micro text-muted-foreground mt-4">
            2 minutes to set up • No credit card required
          </p>
        </motion.div>
      </div>
    </MobileLayout>
  );
}