import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useStreak, MILESTONES } from "@/hooks/useStreak";
import StreakCelebration from "@/components/StreakCelebration";
const moods = [
  { id: "drained", label: "Drained", emoji: "😔", color: "#6A6D9E" },
  { id: "tired", label: "Tired", emoji: "😴", color: "#5C7CFA" },
  { id: "okay", label: "Okay", emoji: "😊", color: "#4CAF8C" },
  { id: "good", label: "Good", emoji: "😄", color: "#F2C94C" },
  { id: "great", label: "Great", emoji: "🌟", color: "#F2994A" },
];

const energyChips: Record<string, string[]> = {
  drained: ["Low energy", "Need rest", "Depleted"],
  tired: ["Slow pace", "Need break", "Winding down"],
  okay: ["Steady", "Balanced", "Neutral"],
  good: ["Energized", "Motivated", "Positive"],
  great: ["High energy", "Thriving", "On fire"],
};

// Floating particle component
function FloatingParticle({ delay, duration, size, x, y }: { 
  delay: number; 
  duration: number; 
  size: number; 
  x: number; 
  y: number;
}) {
  return (
    <motion.div
      className="absolute rounded-full bg-white/20"
      style={{
        width: size,
        height: size,
        left: `${x}%`,
        top: `${y}%`,
      }}
      animate={{
        y: [0, -30, 0],
        opacity: [0.2, 0.5, 0.2],
        scale: [1, 1.2, 1],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}

// Generate random particles
const particles = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  delay: Math.random() * 3,
  duration: 4 + Math.random() * 4,
  size: 2 + Math.random() * 4,
  x: Math.random() * 100,
  y: Math.random() * 100,
}));

export default function CheckInPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { refreshStreak } = useStreak();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [reflection, setReflection] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [celebrationStreak, setCelebrationStreak] = useState<number | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    };
    getUser();
  }, []);

  const triggerHaptic = async () => {
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style: ImpactStyle.Light });
    }
  };

  const handleMoodSelect = (moodId: string) => {
    triggerHaptic();
    setSelectedMood(moodId);
    setSelectedChips([]);
  };

  const handleChipToggle = (chip: string) => {
    triggerHaptic();
    setSelectedChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const handleVoiceInput = () => {
    triggerHaptic();
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
    }, 2000);
  };

  const handleSubmit = async () => {
    if (!selectedMood || !userId) return;
    
    triggerHaptic();
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("check_ins").insert({
        user_id: userId,
        mood: selectedMood,
        energy_tags: selectedChips,
        reflection: reflection || null,
      });

      if (error) throw error;
      
      // Refresh streak and check for milestone
      const newStreak = await refreshStreak();
      
      // Check if this is a milestone
      if (MILESTONES.includes(newStreak as typeof MILESTONES[number])) {
        setCelebrationStreak(newStreak);
      } else {
        setIsComplete(true);
        setTimeout(() => {
          navigate("/");
        }, 1500);
      }
    } catch (error) {
      console.error("Error saving check-in:", error);
      toast({
        title: "Couldn't save check-in",
        description: "Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  const handleCelebrationClose = () => {
    setCelebrationStreak(null);
    setIsComplete(true);
    setTimeout(() => {
      navigate("/");
    }, 1000);
  };

  const selectedMoodData = moods.find((m) => m.id === selectedMood);

  return (
    <>
      {/* Streak Celebration Modal */}
      {celebrationStreak !== null && (
        <StreakCelebration 
          streak={celebrationStreak} 
          onClose={handleCelebrationClose} 
        />
      )}
      
      <div className="min-h-screen max-w-[430px] mx-auto relative">
        <div className="min-h-screen checkin-bg relative overflow-hidden">
          {/* Animated floating particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {particles.map((particle) => (
              <FloatingParticle key={particle.id} {...particle} />
          ))}
        </div>

        {/* Subtle grain overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNhKSIgb3BhY2l0eT0iMSIvPjwvc3ZnPg==')]" />

        <AnimatePresence mode="wait">
          {isComplete ? (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-screen px-6"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mb-6"
              >
                <Check className="w-10 h-10 text-accent" />
              </motion.div>
              <p className="text-lg text-foreground/80">Thanks for checking in.</p>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-6 pt-16 pb-32"
            >
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="text-center mb-10"
              >
                <h1 className="text-2xl font-semibold text-foreground mb-2">
                  Take a moment to check in
                </h1>
                <p className="text-muted-foreground text-sm">
                  It takes just 10 seconds.
                </p>
              </motion.div>

              {/* Mood Selection Card */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.1 }}
                className="checkin-card rounded-2xl p-6 mb-6"
              >
                <p className="text-sm text-muted-foreground mb-4 text-center">
                  How are you feeling?
                </p>
                <div className="flex justify-between">
                  {moods.map((mood) => (
                    <motion.button
                      key={mood.id}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleMoodSelect(mood.id)}
                      className={`flex flex-col items-center gap-2 p-2 rounded-xl transition-all duration-200 ${
                        selectedMood === mood.id
                          ? "scale-110"
                          : selectedMood
                          ? "opacity-50"
                          : ""
                      }`}
                      style={{
                        boxShadow:
                          selectedMood === mood.id
                            ? `0 0 20px ${mood.color}40`
                            : "none",
                      }}
                    >
                      <span className="text-3xl">{mood.emoji}</span>
                      <span
                        className="text-xs font-medium transition-colors"
                        style={{
                          color: selectedMood === mood.id ? mood.color : undefined,
                        }}
                      >
                        {mood.label}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Energy Chips */}
              <AnimatePresence>
                {selectedMood && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="mb-6"
                  >
                    <p className="text-xs text-muted-foreground mb-3 text-center">
                      Anything else? (optional)
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {energyChips[selectedMood]?.map((chip) => (
                        <motion.button
                          key={chip}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleChipToggle(chip)}
                          className={`px-4 py-2 rounded-full text-sm transition-all duration-200 ${
                            selectedChips.includes(chip)
                              ? "bg-accent/20 text-accent border border-accent/30"
                              : "bg-card/50 text-muted-foreground border border-border/30"
                          }`}
                        >
                          {chip}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Reflection Input */}
              <AnimatePresence>
                {selectedMood && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15, delay: 0.05 }}
                    className="mb-8"
                  >
                    <div className="relative">
                      <Input
                        value={reflection}
                        onChange={(e) => setReflection(e.target.value)}
                        placeholder="One word to describe today (optional)"
                        className="bg-card/50 border-border/30 pr-12 h-12 rounded-xl text-foreground placeholder:text-muted-foreground/60 focus:border-accent/50 focus:ring-accent/20"
                      />
                      <button
                        onClick={handleVoiceInput}
                        className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all ${
                          isListening
                            ? "bg-accent/20 text-accent animate-pulse"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Mic className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <AnimatePresence>
                {selectedMood && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15, delay: 0.1 }}
                  >
                    <Button
                      onClick={handleSubmit}
                      disabled={isSubmitting || !userId}
                      className="w-full h-14 rounded-full text-base font-medium transition-all duration-200"
                      style={{
                        background: selectedMoodData
                          ? `linear-gradient(135deg, ${selectedMoodData.color}, ${selectedMoodData.color}80)`
                          : undefined,
                      }}
                    >
                      <motion.span
                        animate={{ scale: isSubmitting ? 0.95 : 1 }}
                        className="flex items-center gap-2"
                      >
                        {isSubmitting ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                          />
                        ) : (
                          "Log Check-In"
                        )}
                      </motion.span>
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
