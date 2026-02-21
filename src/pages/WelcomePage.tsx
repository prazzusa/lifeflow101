import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowRight, Sparkles, Heart, Briefcase, Dumbbell, Target, TrendingUp, Users, CheckCircle2, Zap, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Feature showcase data
const features = [
  {
    icon: Heart,
    title: "Personal Growth",
    description: "Build better habits, track mindfulness, improve sleep quality",
    color: "from-primary/20 to-primary/5",
    iconColor: "text-primary",
    examples: ["Morning meditation", "Screen time limits", "Quality sleep"],
  },
  {
    icon: Briefcase,
    title: "Professional Success",
    description: "Stay focused, manage time, achieve career goals",
    color: "from-accent/20 to-accent/5",
    iconColor: "text-accent",
    examples: ["Deep work sessions", "Goal tracking", "Skill development"],
  },
  {
    icon: Dumbbell,
    title: "Fitness & Health",
    description: "Track workouts, monitor nutrition, reach your fitness goals",
    color: "from-success/20 to-success/5",
    iconColor: "text-success",
    examples: ["Workout logging", "Progress tracking", "Nutrition monitoring"],
  },
];

export default function WelcomePage() {
  const navigate = useNavigate();
  const [currentFeatureIndex, setCurrentFeatureIndex] = useState(0);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Rotate features every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeatureIndex((prev) => (prev + 1) % features.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Check for OAuth callback
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // User is authenticated, check if they've onboarded
        const hasOnboarded = localStorage.getItem("goals360_onboarded") === "true";
        if (hasOnboarded) {
          navigate("/");
        } else {
          navigate("/onboarding");
        }
      }
    };
    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        const hasOnboarded = localStorage.getItem("goals360_onboarded") === "true";
        if (hasOnboarded) {
          navigate("/");
        } else {
          navigate("/onboarding");
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    try {
      // Redirect to /auth which handles proper profile checking and routing
      let redirectTo = `${window.location.origin}/auth`;
      if (Capacitor.isNativePlatform()) {
        // For mobile, use the app's custom URL scheme
        redirectTo = `com.goals360.app://auth`;
      }
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });
      if (error) throw error;
      // Note: User will be redirected to Google, then back to /auth
    } catch (error: any) {
      toast.error(error.message || "Failed to sign in with Google");
      setIsSigningIn(false);
    }
  };

  const currentFeature = features[currentFeatureIndex];

  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        {/* Gradient background layers */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/8 via-background to-background" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-gradient-radial from-primary/15 via-primary/5 to-transparent blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] rounded-full bg-gradient-radial from-success/10 via-transparent to-transparent blur-3xl" />
        <div className="absolute top-1/3 left-0 w-[300px] h-[300px] rounded-full bg-gradient-radial from-accent/10 via-transparent to-transparent blur-3xl" />

        {/* Animated particles floating */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-primary/20"
            style={{
              left: `${10 + i * 12}%`,
              bottom: `${5 + (i % 3) * 8}%`,
            }}
            animate={{
              y: [0, -150, -300],
              opacity: [0, 0.6, 0],
              scale: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 5 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.6,
              ease: "easeOut",
            }}
          />
        ))}

        {/* Content */}
        <div className="relative z-10 flex flex-col flex-1 px-6 py-2">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-3 mb-4"
          >
            <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">GOALS360</span>
          </motion.div>

          {/* Main Hero Content */}
          <div className="flex-1 flex flex-col justify-center">
            {/* Hero Title */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-center mb-3"
            >
              <h1 className="text-2xl font-bold text-foreground mb-2 leading-tight">
                Balance Your Life,<br />
                <span className="text-primary">One Habit at a Time</span>
              </h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="text-muted-foreground text-sm leading-snug max-w-[280px] mx-auto line-clamp-2"
              >
                A calm companion for personal, professional, and fitness growth
              </motion.p>
            </motion.div>

            {/* Rotating Feature Showcase */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentFeatureIndex}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
                className="mb-4"
              >
              <div className={`relative rounded-2xl p-4 bg-gradient-to-br ${currentFeature.color} border border-border/50 backdrop-blur-sm`}>
                <div className="flex items-center gap-3 mb-3">
                  <motion.div
                    initial={{ scale: 0.8, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className={`w-12 h-12 rounded-xl bg-card/80 backdrop-blur-sm flex items-center justify-center ${currentFeature.iconColor}`}
                  >
                    <currentFeature.icon className="w-6 h-6" />
                  </motion.div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">
                      {currentFeature.title}
                    </h3>
                    <p className="text-muted-foreground text-xs">
                      {currentFeature.description}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1.5">
                  {currentFeature.examples.map((example, idx) => (
                    <motion.div
                      key={example}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + idx * 0.1 }}
                      className="px-2.5 py-1 rounded-full bg-card/60 backdrop-blur-sm text-xs text-foreground/80 flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3 text-success" />
                      {example}
                    </motion.div>
                  ))}
                </div>

                {/* Feature indicator dots */}
                <div className="flex justify-center gap-2 mt-3">
                  {features.map((_, idx) => (
                    <motion.button
                      key={idx}
                      onClick={() => setCurrentFeatureIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === currentFeatureIndex
                          ? "w-5 bg-primary"
                          : "w-1.5 bg-muted-foreground/30"
                      }`}
                      whileHover={{ scale: 1.2 }}
                    />
                  ))}
                </div>
              </div>
              </motion.div>
            </AnimatePresence>

            {/* Key Benefits */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mb-3 space-y-1.5"
            >
              {[
                { icon: Target, text: "Track progress across all life areas" },
                { icon: TrendingUp, text: "Get insights and personalized guidance" },
                { icon: Zap, text: "Build lasting habits that stick" },
              ].map((item, i) => (
                <motion.div
                  key={item.text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + i * 0.1 }}
                  className="flex items-center gap-3 text-muted-foreground"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <item.icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm">{item.text}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="mt-auto space-y-3"
          >
            {/* Primary Sign In Button */}
            <motion.button
              onClick={() => navigate("/auth")}
              whileHover={{ scale: 1.02, borderColor: "rgba(34,211,238,0.35)" }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.08 }}
              className="group w-full h-[54px] px-6 rounded-[27px] flex items-center justify-between transition-all duration-120"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.10)",
                boxShadow: "inset 0 1px 0 0 rgba(34,211,238,0.18)",
              }}
              aria-label="Sign in"
            >
              <span className="flex-1 text-center font-semibold text-[#E5E7EB]">
                Sign In
              </span>
              <ChevronRight className="w-5 h-5 text-[#9CA3AF] group-hover:text-[#22D3EE] transition-colors" />
            </motion.button>

            {/* Divider */}
            <div className="flex items-center gap-3 py-[10px]">
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.10)" }} />
              <span className="text-sm text-[#9CA3AF]">or</span>
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.10)" }} />
            </div>

            {/* Google Sign In Button */}
            <motion.button
              onClick={handleGoogleSignIn}
              disabled={isSigningIn}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.08 }}
              className="w-full h-[54px] px-6 rounded-[27px] flex items-center justify-center gap-3 transition-all disabled:opacity-75 disabled:cursor-not-allowed"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
              aria-label="Continue with Google"
            >
              {isSigningIn ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-[#E5E7EB] border-t-transparent rounded-full"
                />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              )}
              <span className="font-medium text-[#E5E7EB]">
                {isSigningIn ? "Signing in..." : "Continue with Google"}
              </span>
            </motion.button>

            {/* New User Label Row */}
            <div className="flex items-center gap-3 py-[14px]">
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.10)" }} />
              <span className="text-[13px] text-[#9CA3AF]">New here?</span>
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.10)" }} />
            </div>

            {/* Begin Your Journey Button */}
            <motion.button
              onClick={() => navigate("/onboarding")}
              whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(96,165,250,0.25)" }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.08 }}
              className="w-full h-[54px] px-6 rounded-[27px] gradient-primary text-primary-foreground text-lg font-semibold flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl transition-all"
              aria-label="Begin your journey"
            >
              Begin Your Journey
              <ArrowRight className="w-5 h-5" />
            </motion.button>

            <p className="text-center text-[13px] text-[#9CA3AF] mt-4">
              No pressure. No judgement. Just progress.
            </p>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4 }}
              className="flex items-center justify-center gap-6 mt-6 text-xs text-[#9CA3AF]"
            >
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                <span>Trusted by thousands</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                <span>Free to start</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </MobileLayout>
  );
}
