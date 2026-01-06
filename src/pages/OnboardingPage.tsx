import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, ArrowRight, Check, Sparkles, 
  Dumbbell, Brain, Briefcase, Scale, Heart, 
  Zap, Clock, Moon, Target, Smartphone,
  Focus, Calendar, TrendingUp, BookOpen,
  Flame, RefreshCw, Building2, Lightbulb,
  Mail, Loader2, Coffee, Battery, Compass,
  SkipForward
} from "lucide-react";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Types
type FocusArea = "fitness" | "personal" | "professional";
type FitnessGoal = "lose" | "maintain" | "gain" | "health" | "consistency";
type ActivityLevel = "sedentary" | "light" | "moderate" | "very";
type Experience = "fresh" | "struggled" | "rebuilding" | "disciplined";
type TimeCommitment = "5min" | "10min" | "20min" | "flexible";
type PersonalHabit = "sleep" | "morning" | "stress" | "screentime";
type ProfessionalHabit = "focus" | "schedule" | "goals" | "skills";
type Commitment = "yes" | "small";
type WorkStyle = "structured" | "flexible" | "mixed";
type EnergyPattern = "morning" | "afternoon" | "evening" | "variable";

interface OnboardingState {
  focusAreas: FocusArea[];
  fitnessGoal: FitnessGoal | null;
  height: { value: number; unit: "cm" | "ft" };
  currentWeight: { value: number; unit: "kg" | "lb" };
  targetWeight: { value: number; unit: "kg" | "lb" };
  activityLevel: ActivityLevel | null;
  experience: Experience | null;
  timeCommitment: TimeCommitment | null;
  personalHabits: PersonalHabit[];
  professionalHabits: ProfessionalHabit[];
  commitment: Commitment | null;
  workStyle: WorkStyle | null;
  energyPattern: EnergyPattern | null;
}

// Step types for dynamic flow
type StepType = 
  | "welcome"
  | "focus"
  | "fitnessGoal"
  | "height"
  | "currentWeight"
  | "targetWeight"
  | "activityLevel"
  | "experience"
  | "timeCommitment"
  | "personalHabits"
  | "professionalHabits"
  | "workStyle"
  | "energyPattern"
  | "commitment"
  | "encouragement"
  | "account";

// Steps that can be skipped
const SKIPPABLE_STEPS: StepType[] = [
  "height",
  "currentWeight", 
  "targetWeight",
  "activityLevel",
  "personalHabits",
  "professionalHabits",
  "workStyle",
  "energyPattern",
];

const STORAGE_KEY = "lifeflow_onboarding_progress";

// Persona Types
type PersonaType = "balanced" | "fitness-focused" | "professional-driven" | "wellness-seeker" | "holistic-achiever" | "getting-started";

interface Persona {
  type: PersonaType;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  traits: string[];
  personalizedMessage: (step: StepType) => string;
}

// Persona Detection System
function detectPersona(state: OnboardingState): PersonaType {
  const { focusAreas, experience, timeCommitment, commitment } = state;
  
  // Balanced persona - all three areas selected
  if (focusAreas.length === 3) {
    return "holistic-achiever";
  }
  
  // Single focus area personas
  if (focusAreas.length === 1) {
    if (focusAreas.includes("fitness")) {
      return "fitness-focused";
    }
    if (focusAreas.includes("professional")) {
      return "professional-driven";
    }
    if (focusAreas.includes("personal")) {
      return "wellness-seeker";
    }
  }
  
  // Two focus areas - balanced approach
  if (focusAreas.length === 2) {
    return "balanced";
  }
  
  // Starting fresh - new user
  if (experience === "fresh" || experience === null) {
    return "getting-started";
  }
  
  return "balanced";
}

// Persona Definitions
const personas: Record<PersonaType, Persona> = {
  "balanced": {
    type: "balanced",
    name: "Balanced Builder",
    description: "You're seeking harmony across multiple life areas",
    icon: Target,
    color: "text-primary",
    traits: ["Multi-faceted", "Balanced", "Comprehensive"],
    personalizedMessage: (step) => {
      const messages: Record<string, string> = {
        "fitnessGoal": "Let's fine-tune your fitness goals while keeping balance in mind",
        "personalHabits": "Which personal habits will support your balanced lifestyle?",
        "professionalHabits": "How can we enhance your professional habits without burnout?",
        "timeCommitment": "With multiple goals, finding the right time balance is key",
      };
      return messages[step] || "";
    },
  },
  "fitness-focused": {
    type: "fitness-focused",
    name: "Fitness Enthusiast",
    description: "You're passionate about physical health and wellness",
    icon: Dumbbell,
    color: "text-success",
    traits: ["Active", "Goal-oriented", "Health-conscious"],
    personalizedMessage: (step) => {
      const messages: Record<string, string> = {
        "fitnessGoal": "What's driving your fitness journey? Let's set a clear goal",
        "activityLevel": "Tell us about your current activity level—we'll build from there",
        "timeCommitment": "How much time can you dedicate to your fitness goals?",
      };
      return messages[step] || "";
    },
  },
  "professional-driven": {
    type: "professional-driven",
    name: "Career Achiever",
    description: "You're focused on professional growth and productivity",
    icon: Briefcase,
    color: "text-accent",
    traits: ["Ambitious", "Structured", "Growth-focused"],
    personalizedMessage: (step) => {
      const messages: Record<string, string> = {
        "professionalHabits": "Which professional habits will help you reach your goals?",
        "workStyle": "Understanding your work style helps us personalize your approach",
        "energyPattern": "When do you do your best work? We'll optimize your schedule",
        "timeCommitment": "Efficient time management is key—how much can you commit?",
      };
      return messages[step] || "";
    },
  },
  "wellness-seeker": {
    type: "wellness-seeker",
    name: "Wellness Seeker",
    description: "You're prioritizing personal well-being and life balance",
    icon: Heart,
    color: "text-habits",
    traits: ["Mindful", "Self-care focused", "Holistic"],
    personalizedMessage: (step) => {
      const messages: Record<string, string> = {
        "personalHabits": "Which personal habits matter most to your well-being?",
        "experience": "Your wellness journey is unique—tell us about your experience",
        "timeCommitment": "Self-care takes time—what's realistic for your lifestyle?",
      };
      return messages[step] || "";
    },
  },
  "holistic-achiever": {
    type: "holistic-achiever",
    name: "Holistic Achiever",
    description: "You're committed to improving all areas of your life",
    icon: Sparkles,
    color: "text-primary",
    traits: ["Comprehensive", "Ambitious", "Integrated"],
    personalizedMessage: (step) => {
      const messages: Record<string, string> = {
        "fitnessGoal": "With a holistic approach, let's define your fitness priorities",
        "personalHabits": "Personal habits form the foundation—which resonate with you?",
        "professionalHabits": "Professional habits will elevate your career growth",
        "timeCommitment": "Balancing everything takes strategy—how much time can you dedicate?",
      };
      return messages[step] || "";
    },
  },
  "getting-started": {
    type: "getting-started",
    name: "New Explorer",
    description: "You're beginning your journey to better habits",
    icon: Compass,
    color: "text-warning",
    traits: ["Beginner-friendly", "Simple", "Encouraging"],
    personalizedMessage: (step) => {
      const messages: Record<string, string> = {
        "focus": "Let's start simple—what matters most to you right now?",
        "experience": "Everyone starts somewhere—what's your experience with habits?",
        "timeCommitment": "Small steps lead to big changes—what's realistic for you?",
        "commitment": "Showing up consistently is more important than perfection",
      };
      return messages[step] || "";
    },
  },
};

// Get persona from state
function getPersona(state: OnboardingState): Persona {
  const personaType = detectPersona(state);
  return personas[personaType];
}

// Enhanced page transition variants
const pageVariants = {
  initial: (direction: number) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0,
    scale: 0.95,
  }),
  animate: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 30,
      opacity: { duration: 0.2 },
    },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -100 : 100,
    opacity: 0,
    scale: 0.95,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 30,
      opacity: { duration: 0.2 },
    },
  }),
};

// Save progress to localStorage
function saveProgress(stepIndex: number, state: OnboardingState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ stepIndex, state, savedAt: Date.now() }));
}

// Load progress from localStorage
function loadProgress(): { stepIndex: number; state: OnboardingState } | null {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return null;
  
  try {
    const parsed = JSON.parse(saved);
    // Only restore if saved within last 24 hours
    if (Date.now() - parsed.savedAt < 24 * 60 * 60 * 1000) {
      return { stepIndex: parsed.stepIndex, state: parsed.state };
    }
  } catch (e) {
    console.error("Failed to parse saved progress:", e);
  }
  return null;
}

// Clear progress from localStorage
function clearProgress() {
  localStorage.removeItem(STORAGE_KEY);
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [savedProgress, setSavedProgress] = useState<{ stepIndex: number; state: OnboardingState } | null>(null);
  
  const [state, setState] = useState<OnboardingState>({
    focusAreas: [],
    fitnessGoal: null,
    height: { value: 170, unit: "cm" },
    currentWeight: { value: 70, unit: "kg" },
    targetWeight: { value: 65, unit: "kg" },
    activityLevel: null,
    experience: null,
    timeCommitment: null,
    personalHabits: [],
    professionalHabits: [],
    commitment: null,
    workStyle: null,
    energyPattern: null,
  });

  // Check for OAuth callback and handle authentication
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // User is authenticated via OAuth, check if they need to complete onboarding
        const hasOnboarded = localStorage.getItem("lifeflow_onboarded") === "true";
        if (hasOnboarded) {
          // User already onboarded, redirect to home
          navigate("/");
        } else {
          // User needs to complete onboarding, they're already on the right page
          // Check if they have a saved profile
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("user_id", session.user.id)
            .single();
          
          if (profile) {
            // User has a profile, they might have started onboarding before
            // Load their saved progress if any
            const progress = loadProgress();
            if (progress && progress.stepIndex > 0) {
              setSavedProgress(progress);
              setShowResumePrompt(true);
            }
          }
        }
      }
    };
    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        const hasOnboarded = localStorage.getItem("lifeflow_onboarded") === "true";
        if (hasOnboarded) {
          navigate("/");
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  // Check for saved progress on mount
  useEffect(() => {
    const progress = loadProgress();
    if (progress && progress.stepIndex > 0) {
      setSavedProgress(progress);
      setShowResumePrompt(true);
    }
  }, []);

  // Save progress on state/step change
  useEffect(() => {
    if (stepIndex > 0) {
      saveProgress(stepIndex, state);
    }
  }, [stepIndex, state]);

  // Handle resume
  const handleResume = () => {
    if (savedProgress) {
      setStepIndex(savedProgress.stepIndex);
      setState(savedProgress.state);
    }
    setShowResumePrompt(false);
  };

  // Handle start fresh
  const handleStartFresh = () => {
    clearProgress();
    setShowResumePrompt(false);
  };

  // Dynamically compute steps based on focus areas
  const steps: StepType[] = useMemo(() => {
    const baseSteps: StepType[] = ["welcome", "focus"];
    
    const hasFitness = state.focusAreas.includes("fitness");
    const hasPersonal = state.focusAreas.includes("personal");
    const hasProfessional = state.focusAreas.includes("professional");
    
    // If no selection yet, show minimal default flow
    if (state.focusAreas.length === 0) {
      return [...baseSteps, "experience", "timeCommitment", "commitment", "encouragement", "account"];
    }
    
    // Fitness branch: include physical metrics
    if (hasFitness) {
      baseSteps.push("fitnessGoal", "height", "currentWeight", "targetWeight", "activityLevel");
    }
    
    // Personal habits branch
    if (hasPersonal) {
      baseSteps.push("personalHabits");
    }
    
    // Professional habits branch
    if (hasProfessional) {
      baseSteps.push("professionalHabits", "workStyle", "energyPattern");
    }
    
    // Common ending steps
    baseSteps.push("experience", "timeCommitment", "commitment", "encouragement", "account");
    
    return baseSteps;
  }, [state.focusAreas]);

  const currentStep = steps[stepIndex];
  const totalSteps = steps.length;
  const progress = ((stepIndex + 1) / totalSteps) * 100;
  const isSkippable = SKIPPABLE_STEPS.includes(currentStep);

  const canProceed = (): boolean => {
    switch (currentStep) {
      case "welcome": return true;
      case "focus": return state.focusAreas.length > 0 && state.focusAreas.length <= 3;
      case "fitnessGoal": return state.fitnessGoal !== null;
      case "height": return state.height.value > 0;
      case "currentWeight": return state.currentWeight.value > 0;
      case "targetWeight": return state.targetWeight.value > 0;
      case "activityLevel": return state.activityLevel !== null;
      case "experience": return state.experience !== null;
      case "timeCommitment": return state.timeCommitment !== null;
      case "personalHabits": return state.personalHabits.length > 0;
      case "professionalHabits": return state.professionalHabits.length > 0;
      case "workStyle": return state.workStyle !== null;
      case "energyPattern": return state.energyPattern !== null;
      case "commitment": return state.commitment !== null;
      case "encouragement": return true;
      case "account": return true;
      default: return false;
    }
  };

  const saveProfileToDatabase = async (userId: string) => {
    const { error } = await supabase.from("profiles").insert({
      user_id: userId,
      focus_areas: state.focusAreas,
      fitness_goal: state.fitnessGoal,
      height_value: state.focusAreas.includes("fitness") ? state.height.value : null,
      height_unit: state.focusAreas.includes("fitness") ? state.height.unit : null,
      current_weight_value: state.focusAreas.includes("fitness") ? state.currentWeight.value : null,
      current_weight_unit: state.focusAreas.includes("fitness") ? state.currentWeight.unit : null,
      target_weight_value: state.focusAreas.includes("fitness") ? state.targetWeight.value : null,
      target_weight_unit: state.focusAreas.includes("fitness") ? state.targetWeight.unit : null,
      activity_level: state.activityLevel,
      experience: state.experience,
      time_commitment: state.timeCommitment,
      personal_habits: state.personalHabits,
      professional_habits: state.professionalHabits,
      commitment: state.commitment,
    });

    if (error) {
      console.error("Error saving profile:", error);
      throw error;
    }
  };

  const handleNext = () => {
    if (stepIndex < totalSteps - 1) {
      setDirection(1);
      setStepIndex(stepIndex + 1);
    }
  };

  const handleSkip = () => {
    if (stepIndex < totalSteps - 1) {
      setDirection(1);
      setStepIndex(stepIndex + 1);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setDirection(-1);
      setStepIndex(stepIndex - 1);
    } else {
      navigate("/welcome");
    }
  };

  const handleAuthComplete = async (userId: string) => {
    setIsLoading(true);
    try {
      await saveProfileToDatabase(userId);
      localStorage.setItem("lifeflow_preferences", JSON.stringify(state));
      localStorage.setItem("lifeflow_onboarded", "true");
      clearProgress(); // Clear saved progress on completion
      toast.success("Welcome to LifeFlow!");
      navigate("/");
    } catch (error) {
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Hide header on account step
  const showHeader = currentStep !== "account";
  
  // Get current persona
  const currentPersona = getPersona(state);

  const renderStep = () => {
    switch (currentStep) {
      case "welcome":
        return <WelcomeVisionStep />;
      case "focus":
        return <FocusSelectionStep state={state} setState={setState} persona={currentPersona} />;
      case "fitnessGoal":
        return <FitnessGoalStep state={state} setState={setState} persona={currentPersona} />;
      case "height":
        return <HeightStep state={state} setState={setState} persona={currentPersona} />;
      case "currentWeight":
        return <CurrentWeightStep state={state} setState={setState} persona={currentPersona} />;
      case "targetWeight":
        return <TargetWeightStep state={state} setState={setState} persona={currentPersona} />;
      case "activityLevel":
        return <ActivityLevelStep state={state} setState={setState} persona={currentPersona} />;
      case "experience":
        return <ExperienceStep state={state} setState={setState} persona={currentPersona} />;
      case "timeCommitment":
        return <TimeCommitmentStep state={state} setState={setState} persona={currentPersona} />;
      case "personalHabits":
        return <PersonalHabitsStep state={state} setState={setState} persona={currentPersona} />;
      case "professionalHabits":
        return <ProfessionalHabitsStep state={state} setState={setState} persona={currentPersona} />;
      case "workStyle":
        return <WorkStyleStep state={state} setState={setState} persona={currentPersona} />;
      case "energyPattern":
        return <EnergyPatternStep state={state} setState={setState} persona={currentPersona} />;
      case "commitment":
        return <CommitmentStep state={state} setState={setState} persona={currentPersona} />;
      case "encouragement":
        return <EncouragementStep state={state} persona={currentPersona} />;
      case "account":
        return (
          <AccountCreationStep 
            onAuthComplete={handleAuthComplete} 
            isLoading={isLoading}
            onBack={handleBack}
          />
        );
      default:
        return null;
    }
  };

  const getButtonText = () => {
    if (currentStep === "encouragement") return "Create Account";
    if (currentStep === "welcome") return "Let's Begin";
    return "Continue";
  };

  // Resume prompt modal
  if (showResumePrompt) {
    return (
      <MobileLayout>
        <div className="min-h-screen flex flex-col items-center justify-center px-8 bg-background">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 mx-auto mb-6 rounded-2xl gradient-primary flex items-center justify-center shadow-lg"
          >
            <Sparkles className="w-10 h-10 text-primary-foreground" />
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-2xl font-bold text-foreground text-center mb-2"
          >
            Welcome back!
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-center mb-8"
          >
            You have saved progress. Would you like to continue where you left off?
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="w-full space-y-3"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleResume}
              className="w-full py-4 px-6 rounded-2xl gradient-primary text-primary-foreground text-lg font-semibold"
            >
              Continue Where I Left Off
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStartFresh}
              className="w-full py-4 px-6 rounded-2xl glass-card text-foreground text-lg font-medium"
            >
              Start Fresh
            </motion.button>
          </motion.div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col bg-background">
        {/* Header with progress */}
        {showHeader && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-6 pt-6 pb-4"
          >
            <div className="flex items-center justify-between mb-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleBack}
                className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-muted-foreground" />
              </motion.button>
              
              {/* Persona Badge - Show after focus selection */}
              {stepIndex > 1 && state.focusAreas.length > 0 && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/80 backdrop-blur-sm border border-border/50"
                >
                  <currentPersona.icon className={`w-4 h-4 ${currentPersona.color}`} />
                  <span className="text-xs font-medium text-foreground/80">{currentPersona.name}</span>
                </motion.div>
              )}

              {/* Skip button for optional steps */}
              {isSkippable ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSkip}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span>Skip</span>
                  <SkipForward className="w-4 h-4" />
                </motion.button>
              ) : (
                <div className="w-10" />
              )}
            </div>
            
            {/* Progress bar with persona color hint */}
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  stepIndex > 1 && state.focusAreas.length > 0 
                    ? currentPersona.color === "text-primary" ? "gradient-primary" 
                    : currentPersona.color === "text-success" ? "bg-gradient-to-r from-success to-success/80"
                    : currentPersona.color === "text-accent" ? "bg-gradient-to-r from-accent to-accent/80"
                    : "gradient-primary"
                    : "gradient-primary"
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
              />
            </div>
            
            {/* Step indicator */}
            <div className="flex justify-center mt-2">
              <span className="text-xs text-muted-foreground">
                Step {stepIndex + 1} of {totalSteps}
              </span>
            </div>
          </motion.div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="px-6 pb-32"
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Fixed CTA - hide on account step */}
        {currentStep !== "account" && (
          <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNext}
              disabled={!canProceed()}
              className={`w-full py-4 px-6 rounded-2xl text-lg font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${
                canProceed()
                  ? "gradient-primary text-primary-foreground shadow-lg"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {getButtonText()}
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        )}
      </div>
    </MobileLayout>
  );
}

// Account Creation Step with Social Login
function AccountCreationStep({ 
  onAuthComplete, 
  isLoading,
  onBack
}: { 
  onAuthComplete: (userId: string) => void;
  isLoading: boolean;
  onBack: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [authMode, setAuthMode] = useState<"signup" | "login">("signup");

  const handleGoogleSignIn = async () => {
    setIsSigningUp(true);
    try {
      // Determine redirect URL based on platform
      let redirectTo = `${window.location.origin}/`;
      if (Capacitor.isNativePlatform()) {
        // For mobile, use the app's custom URL scheme
        redirectTo = `com.lifeflow.app://`;
      }
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });
      if (error) throw error;
    } catch (error: any) {
      toast.error(error.message || "Failed to sign in with Google");
      setIsSigningUp(false);
    }
  };

  const handleEmailAuth = async () => {
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setIsSigningUp(true);
    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
          },
        });
        if (error) throw error;
        if (data.user) {
          onAuthComplete(data.user.id);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.user) {
          onAuthComplete(data.user.id);
        }
      }
    } catch (error: any) {
      if (error.message.includes("already registered")) {
        toast.error("Email already registered. Try logging in instead.");
        setAuthMode("login");
      } else {
        toast.error(error.message || "Authentication failed");
      }
      setIsSigningUp(false);
    }
  };

  return (
    <div className="pt-6 min-h-screen">
      {/* Back button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        whileTap={{ scale: 0.95 }}
        onClick={onBack}
        className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors mb-6"
      >
        <ArrowLeft className="w-5 h-5 text-muted-foreground" />
      </motion.button>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="w-20 h-20 mx-auto mb-6 rounded-2xl gradient-primary flex items-center justify-center shadow-lg"
      >
        <Sparkles className="w-10 h-10 text-primary-foreground" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-2xl font-bold text-foreground text-center mb-2"
      >
        {authMode === "signup" ? "Create Your Account" : "Welcome Back"}
      </motion.h1>
      
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-muted-foreground text-center mb-8"
      >
        {authMode === "signup" 
          ? "Save your progress and sync across devices" 
          : "Sign in to continue your journey"}
      </motion.p>

      {/* Social Login Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-3 mb-6"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGoogleSignIn}
          disabled={isSigningUp || isLoading}
          className="w-full py-4 px-6 rounded-2xl glass-card border-2 border-transparent hover:border-border flex items-center justify-center gap-3 transition-all"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span className="font-medium text-foreground">Continue with Google</span>
        </motion.button>

        {/* Note about other providers */}
        <p className="text-xs text-center text-muted-foreground">
          Apple & Facebook coming soon
        </p>
      </motion.div>

      {/* Divider */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex items-center gap-4 mb-6"
      >
        <div className="flex-1 h-px bg-border" />
        <span className="text-sm text-muted-foreground">or</span>
        <div className="flex-1 h-px bg-border" />
      </motion.div>

      {/* Email Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="space-y-4"
      >
        <div>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-4 rounded-2xl glass-card border-2 border-transparent focus:border-primary focus:outline-none text-foreground placeholder:text-muted-foreground transition-all"
          />
        </div>
        
        <div>
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-4 rounded-2xl glass-card border-2 border-transparent focus:border-primary focus:outline-none text-foreground placeholder:text-muted-foreground transition-all"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleEmailAuth}
          disabled={isSigningUp || isLoading || !email || !password}
          className={`w-full py-4 px-6 rounded-2xl text-lg font-semibold flex items-center justify-center gap-2 transition-all ${
            !isSigningUp && !isLoading && email && password
              ? "gradient-primary text-primary-foreground shadow-lg"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {(isSigningUp || isLoading) ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Please wait...</span>
            </>
          ) : (
            <>
              <Mail className="w-5 h-5" />
              <span>{authMode === "signup" ? "Sign Up with Email" : "Sign In"}</span>
            </>
          )}
        </motion.button>

        {/* Toggle auth mode */}
        <p className="text-center text-sm text-muted-foreground pt-2">
          {authMode === "signup" ? (
            <>
              Already have an account?{" "}
              <button 
                onClick={() => setAuthMode("login")} 
                className="text-primary font-medium hover:underline"
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              Don't have an account?{" "}
              <button 
                onClick={() => setAuthMode("signup")} 
                className="text-primary font-medium hover:underline"
              >
                Sign up
              </button>
            </>
          )}
        </p>
      </motion.div>
    </div>
  );
}

// Step Components
function WelcomeVisionStep() {
  return (
    <div className="pt-8 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className="w-24 h-24 mx-auto mb-8 rounded-3xl gradient-primary flex items-center justify-center shadow-xl"
      >
        <Sparkles className="w-12 h-12 text-primary-foreground" />
      </motion.div>
      
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-3xl font-bold text-foreground mb-4"
      >
        Welcome to LifeFlow
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-lg text-muted-foreground leading-relaxed max-w-sm mx-auto"
      >
        Let's personalize your experience. This will help us create a plan that fits your life perfectly.
      </motion.p>
      
      <div className="mt-10 space-y-3">
        {[
          { icon: Target, text: "Set meaningful goals" },
          { icon: Heart, text: "Build lasting habits" },
          { icon: Zap, text: "Track your progress" },
        ].map(({ icon: Icon, text }, i) => (
          <motion.div
            key={text}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
            className="flex items-center gap-3 justify-center text-muted-foreground"
          >
            <Icon className="w-5 h-5 text-primary" />
            <span>{text}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function FocusSelectionStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  const options = [
    { id: "fitness" as FocusArea, icon: Dumbbell, label: "Physical fitness & health", desc: "Weight, workouts, nutrition", color: "text-fitness" },
    { id: "personal" as FocusArea, icon: Brain, label: "Personal habits", desc: "Sleep, routines, mindset, stress", color: "text-habits" },
    { id: "professional" as FocusArea, icon: Briefcase, label: "Professional habits", desc: "Productivity, focus, goals", color: "text-finance" },
  ];

  const toggle = (id: FocusArea) => {
    setState(prev => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(id)
        ? prev.focusAreas.filter(a => a !== id)
        : prev.focusAreas.length < 3 ? [...prev.focusAreas, id] : prev.focusAreas,
    }));
  };

  // Dynamic messaging based on selections
  const getDynamicMessage = () => {
    if (state.focusAreas.length === 0) {
      return "Select all that apply—we'll tailor your journey";
    }
    if (state.focusAreas.length === 1) {
      return "Great start! You can add more areas or continue";
    }
    if (state.focusAreas.length === 2) {
      return "Perfect balance! Add one more or continue";
    }
    return "Excellent! You're covering all areas—let's continue";
  };

  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        What do you want to improve most right now?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        {getDynamicMessage()}
      </motion.p>
      
      {/* Selection count indicator */}
      {state.focusAreas.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 inline-flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            {state.focusAreas.length} {state.focusAreas.length === 1 ? "area" : "areas"} selected
          </span>
        </motion.div>
      )}
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label, desc, color }, i) => {
          const isSelected = state.focusAreas.includes(id);
          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.05 }}
            >
              <SelectableCard
                isSelected={isSelected}
                onSelect={() => toggle(id)}
                icon={<Icon className={`w-6 h-6 ${isSelected ? color : "text-muted-foreground"}`} />}
                label={label}
                description={desc}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function FitnessGoalStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  const options = [
    { id: "lose" as FitnessGoal, icon: Scale, label: "Lose weight" },
    { id: "maintain" as FitnessGoal, icon: Heart, label: "Maintain weight" },
    { id: "gain" as FitnessGoal, icon: Dumbbell, label: "Gain muscle" },
    { id: "health" as FitnessGoal, icon: Zap, label: "Improve overall health" },
    { id: "consistency" as FitnessGoal, icon: RefreshCw, label: "Build consistency" },
  ];

  const personalizedMessage = persona.personalizedMessage("fitnessGoal") || "Choose one primary goal";

  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        What is your main fitness goal?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        {personalizedMessage}
      </motion.p>
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label }, i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.05 }}
          >
            <SelectableCard
              isSelected={state.fitnessGoal === id}
              onSelect={() => setState(prev => ({ ...prev, fitnessGoal: id }))}
              icon={<Icon className={`w-6 h-6 ${state.fitnessGoal === id ? "text-primary" : "text-muted-foreground"}`} />}
              label={label}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function HeightStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        How tall are you?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        This helps personalize your plan
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <NumberInputCard
          value={state.height.value}
          onChange={(v) => setState(prev => ({ ...prev, height: { ...prev.height, value: v } }))}
          unit={state.height.unit}
          onUnitChange={(u) => setState(prev => ({ ...prev, height: { ...prev.height, unit: u as "cm" | "ft" } }))}
          units={["cm", "ft"]}
          min={100}
          max={250}
          step={1}
        />
      </motion.div>
    </div>
  );
}

function CurrentWeightStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        What's your current weight?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        We'll use this to track your progress
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <NumberInputCard
          value={state.currentWeight.value}
          onChange={(v) => setState(prev => ({ ...prev, currentWeight: { ...prev.currentWeight, value: v } }))}
          unit={state.currentWeight.unit}
          onUnitChange={(u) => setState(prev => ({ ...prev, currentWeight: { ...prev.currentWeight, unit: u as "kg" | "lb" } }))}
          units={["kg", "lb"]}
          min={30}
          max={300}
          step={0.5}
        />
      </motion.div>
    </div>
  );
}

function TargetWeightStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        What's your target weight?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        This helps us personalize your plan—not judge progress.
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <NumberInputCard
          value={state.targetWeight.value}
          onChange={(v) => setState(prev => ({ ...prev, targetWeight: { ...prev.targetWeight, value: v } }))}
          unit={state.targetWeight.unit}
          onUnitChange={(u) => setState(prev => ({ ...prev, targetWeight: { ...prev.targetWeight, unit: u as "kg" | "lb" } }))}
          units={["kg", "lb"]}
          min={30}
          max={300}
          step={0.5}
        />
      </motion.div>
    </div>
  );
}

function ActivityLevelStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  const options = [
    { id: "sedentary" as ActivityLevel, label: "Mostly sedentary", desc: "Desk job, little exercise" },
    { id: "light" as ActivityLevel, label: "Lightly active", desc: "Light exercise 1-3 days/week" },
    { id: "moderate" as ActivityLevel, label: "Moderately active", desc: "Moderate exercise 3-5 days/week" },
    { id: "very" as ActivityLevel, label: "Very active", desc: "Hard exercise 6-7 days/week" },
  ];

  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        How active are you on a typical day?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        Be honest—we'll adjust as you grow
      </motion.p>
      
      <div className="space-y-3">
        {options.map(({ id, label, desc }, i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.05 }}
          >
            <SelectableCard
              isSelected={state.activityLevel === id}
              onSelect={() => setState(prev => ({ ...prev, activityLevel: id }))}
              label={label}
              description={desc}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ExperienceStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  const options = [
    { id: "fresh" as Experience, icon: Sparkles, label: "I'm starting fresh", desc: "New to building habits" },
    { id: "struggled" as Experience, icon: RefreshCw, label: "I've tried before but struggled", desc: "Looking for a better approach" },
    { id: "rebuilding" as Experience, icon: Building2, label: "I'm rebuilding consistency", desc: "Getting back on track" },
    { id: "disciplined" as Experience, icon: Target, label: "I'm disciplined but want structure", desc: "Need a system to follow" },
  ];

  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        Which best describes you?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        There's no wrong answer
      </motion.p>
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label, desc }, i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.05 }}
          >
            <SelectableCard
              isSelected={state.experience === id}
              onSelect={() => setState(prev => ({ ...prev, experience: id }))}
              icon={<Icon className={`w-6 h-6 ${state.experience === id ? "text-primary" : "text-muted-foreground"}`} />}
              label={label}
              description={desc}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function TimeCommitmentStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  const options = [
    { id: "5min" as TimeCommitment, label: "5 minutes", icon: Clock },
    { id: "10min" as TimeCommitment, label: "10 minutes", icon: Clock },
    { id: "20min" as TimeCommitment, label: "20 minutes", icon: Clock },
    { id: "flexible" as TimeCommitment, label: "Flexible", icon: Zap },
  ];

  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        How much time can you realistically commit each day?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        Small actions done daily beat perfect plans.
      </motion.p>
      
      <div className="grid grid-cols-2 gap-3">
        {options.map(({ id, label, icon: Icon }, i) => (
          <motion.button
            key={id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 + i * 0.05 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setState(prev => ({ ...prev, timeCommitment: id }))}
            className={`p-5 rounded-2xl flex flex-col items-center gap-2 transition-all ${
              state.timeCommitment === id
                ? "glass-elevated border-2 border-primary"
                : "glass-card border-2 border-transparent"
            }`}
          >
            <Icon className={`w-8 h-8 ${state.timeCommitment === id ? "text-primary" : "text-muted-foreground"}`} />
            <span className={`font-medium ${state.timeCommitment === id ? "text-foreground" : "text-muted-foreground"}`}>
              {label}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function PersonalHabitsStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  const options = [
    { id: "sleep" as PersonalHabit, icon: Moon, label: "Better sleep" },
    { id: "morning" as PersonalHabit, icon: Coffee, label: "Morning routine" },
    { id: "stress" as PersonalHabit, icon: Heart, label: "Stress management" },
    { id: "screentime" as PersonalHabit, icon: Smartphone, label: "Screen-time control" },
  ];

  const toggle = (id: PersonalHabit) => {
    setState(prev => ({
      ...prev,
      personalHabits: prev.personalHabits.includes(id)
        ? prev.personalHabits.filter(h => h !== id)
        : [...prev.personalHabits, id],
    }));
  };

  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        Which personal habits matter most?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        Select all that resonate with you
      </motion.p>
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label }, i) => {
          const isSelected = state.personalHabits.includes(id);
          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.05 }}
            >
              <SelectableCard
                isSelected={isSelected}
                onSelect={() => toggle(id)}
                icon={<Icon className={`w-6 h-6 ${isSelected ? "text-habits" : "text-muted-foreground"}`} />}
                label={label}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function ProfessionalHabitsStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  const options = [
    { id: "focus" as ProfessionalHabit, icon: Focus, label: "Focus & deep work" },
    { id: "schedule" as ProfessionalHabit, icon: Calendar, label: "Consistent work schedule" },
    { id: "goals" as ProfessionalHabit, icon: TrendingUp, label: "Goal tracking" },
    { id: "skills" as ProfessionalHabit, icon: BookOpen, label: "Skill development" },
  ];

  const toggle = (id: ProfessionalHabit) => {
    setState(prev => ({
      ...prev,
      professionalHabits: prev.professionalHabits.includes(id)
        ? prev.professionalHabits.filter(h => h !== id)
        : [...prev.professionalHabits, id],
    }));
  };

  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        Which professional habits matter most?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        Select all that apply
      </motion.p>
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label }, i) => {
          const isSelected = state.professionalHabits.includes(id);
          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.05 }}
            >
              <SelectableCard
                isSelected={isSelected}
                onSelect={() => toggle(id)}
                icon={<Icon className={`w-6 h-6 ${isSelected ? "text-finance" : "text-muted-foreground"}`} />}
                label={label}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function WorkStyleStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  const options = [
    { id: "structured" as WorkStyle, icon: Calendar, label: "Structured & routine-based", desc: "I prefer consistent schedules" },
    { id: "flexible" as WorkStyle, icon: Compass, label: "Flexible & adaptable", desc: "I work best with variety" },
    { id: "mixed" as WorkStyle, icon: RefreshCw, label: "A mix of both", desc: "Depends on the day" },
  ];

  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        What's your work style?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        This helps us suggest the right approach
      </motion.p>
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label, desc }, i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.05 }}
          >
            <SelectableCard
              isSelected={state.workStyle === id}
              onSelect={() => setState(prev => ({ ...prev, workStyle: id }))}
              icon={<Icon className={`w-6 h-6 ${state.workStyle === id ? "text-primary" : "text-muted-foreground"}`} />}
              label={label}
              description={desc}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function EnergyPatternStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  const options = [
    { id: "morning" as EnergyPattern, icon: Coffee, label: "Morning person", desc: "Most productive early in the day" },
    { id: "afternoon" as EnergyPattern, icon: Zap, label: "Afternoon peak", desc: "Hit my stride after lunch" },
    { id: "evening" as EnergyPattern, icon: Moon, label: "Night owl", desc: "Best focus in the evening" },
    { id: "variable" as EnergyPattern, icon: Battery, label: "It varies", desc: "Energy fluctuates day to day" },
  ];

  return (
    <div className="pt-6">
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        When do you have the most energy?
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mb-8"
      >
        We'll schedule important tasks accordingly
      </motion.p>
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label, desc }, i) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.05 }}
          >
            <SelectableCard
              isSelected={state.energyPattern === id}
              onSelect={() => setState(prev => ({ ...prev, energyPattern: id }))}
              icon={<Icon className={`w-6 h-6 ${state.energyPattern === id ? "text-primary" : "text-muted-foreground"}`} />}
              label={label}
              description={desc}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function CommitmentStep({ state, setState, persona }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>>; persona: Persona }) {
  return (
    <div className="pt-6 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200 }}
        className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center"
      >
        <Lightbulb className="w-10 h-10 text-primary" />
      </motion.div>
      
      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-2xl font-bold text-foreground mb-2"
      >
        One final question...
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-lg text-muted-foreground mb-8 leading-relaxed"
      >
        Can you commit to showing up for yourself daily—even when motivation is low?
      </motion.p>
      
      <div className="space-y-3">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setState(prev => ({ ...prev, commitment: "yes" }))}
          className={`w-full p-5 rounded-2xl flex items-center justify-center gap-3 transition-all ${
            state.commitment === "yes"
              ? "gradient-primary text-primary-foreground"
              : "glass-card"
          }`}
        >
          <Flame className="w-6 h-6" />
          <span className="font-semibold text-lg">Yes, I'm in</span>
        </motion.button>
        
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setState(prev => ({ ...prev, commitment: "small" }))}
          className={`w-full p-5 rounded-2xl flex items-center justify-center gap-3 transition-all ${
            state.commitment === "small"
              ? "glass-elevated border-2 border-primary"
              : "glass-card border-2 border-transparent"
          }`}
        >
          <span className={`font-semibold text-lg ${state.commitment === "small" ? "text-foreground" : "text-muted-foreground"}`}>
            I'll start small
          </span>
        </motion.button>
      </div>
    </div>
  );
}

function EncouragementStep({ state, persona }: { state: OnboardingState; persona: Persona }) {
  // Personalized first day based on selections
  const getFirstDayItems = () => {
    const items = [];
    
    if (state.focusAreas.includes("fitness")) {
      items.push({ icon: Dumbbell, text: "5-10 min movement", color: "text-fitness" });
    }
    if (state.focusAreas.includes("personal")) {
      items.push({ icon: Moon, text: "One simple personal habit", color: "text-habits" });
    }
    if (state.focusAreas.includes("professional")) {
      items.push({ icon: Focus, text: "One focused work session", color: "text-finance" });
    }
    
    // Default if nothing selected
    if (items.length === 0) {
      items.push(
        { icon: Target, text: "Set one meaningful goal", color: "text-primary" },
        { icon: Heart, text: "Complete one small habit", color: "text-habits" }
      );
    }
    
    return items;
  };

  return (
    <div className="pt-10 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", damping: 15, stiffness: 200 }}
        className="w-28 h-28 mx-auto mb-8 rounded-full gradient-success flex items-center justify-center shadow-xl"
      >
        <Check className="w-14 h-14 text-white" />
      </motion.div>
      
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-3xl font-bold text-foreground mb-4"
      >
        You're ready!
      </motion.h1>
      
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-lg text-muted-foreground leading-relaxed max-w-sm mx-auto mb-8"
      >
        You don't need more willpower. You need a system—and you just built one.
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-card rounded-2xl p-5 text-left"
      >
        <h3 className="font-semibold text-foreground mb-3">Your first day includes:</h3>
        <div className="space-y-3">
          {getFirstDayItems().map(({ icon: Icon, text, color }, i) => (
            <motion.div
              key={text}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + i * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <span className="text-muted-foreground">{text}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// Reusable Components
function SelectableCard({ 
  isSelected, 
  onSelect, 
  icon, 
  label, 
  description 
}: { 
  isSelected: boolean; 
  onSelect: () => void; 
  icon?: React.ReactNode;
  label: string; 
  description?: string;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${
        isSelected
          ? "glass-elevated border-2 border-primary"
          : "glass-card border-2 border-transparent"
      }`}
    >
      {icon && (
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
          isSelected ? "bg-primary/10" : "bg-muted"
        }`}>
          {icon}
        </div>
      )}
      
      <div className="flex-1 text-left">
        <span className={`font-medium ${isSelected ? "text-foreground" : "text-muted-foreground"}`}>
          {label}
        </span>
        {description && (
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>

      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
        isSelected ? "border-primary bg-primary" : "border-muted"
      }`}>
        {isSelected && <Check className="w-4 h-4 text-primary-foreground" />}
      </div>
    </motion.button>
  );
}

function NumberInputCard({
  value,
  onChange,
  unit,
  onUnitChange,
  units,
  min,
  max,
  step,
}: {
  value: number;
  onChange: (v: number) => void;
  unit: string;
  onUnitChange: (u: string) => void;
  units: string[];
  min: number;
  max: number;
  step: number;
}) {
  return (
    <div className="glass-card rounded-3xl p-8">
      {/* Unit toggle */}
      <div className="flex justify-center gap-2 mb-8">
        {units.map((u) => (
          <motion.button
            key={u}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onUnitChange(u)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              unit === u
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {u}
          </motion.button>
        ))}
      </div>

      {/* Value display */}
      <div className="text-center mb-8">
        <motion.span 
          key={value}
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-6xl font-bold text-foreground"
        >
          {value}
        </motion.span>
        <span className="text-2xl text-muted-foreground ml-2">{unit}</span>
      </div>

      {/* Slider */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-muted rounded-full appearance-none cursor-pointer accent-primary"
      />

      {/* +/- buttons */}
      <div className="flex justify-center gap-4 mt-6">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onChange(Math.max(min, value - step))}
          className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-2xl text-muted-foreground hover:bg-muted/80 transition-colors"
        >
          −
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onChange(Math.min(max, value + step))}
          className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-2xl text-muted-foreground hover:bg-muted/80 transition-colors"
        >
          +
        </motion.button>
      </div>
    </div>
  );
}
