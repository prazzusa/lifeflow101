import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { 
  ArrowLeft, ArrowRight, Check, Sparkles, 
  Dumbbell, Brain, Briefcase, Scale, Heart, 
  Zap, Clock, Moon, Target, Smartphone,
  Focus, Calendar, TrendingUp, BookOpen,
  Flame, RefreshCw, Building2, Lightbulb,
  Mail, Loader2, Coffee, Battery, Compass,
  SkipForward, Lock, User
} from "lucide-react";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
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

const STORAGE_KEY_BASE = "goals360_onboarding_progress";
const ANON_STORAGE_KEY = `${STORAGE_KEY_BASE}__anon`;
const getStorageKey = (userId: string | null) =>
  userId ? `${STORAGE_KEY_BASE}__${userId}` : ANON_STORAGE_KEY;

// Remove any legacy global key from older versions to prevent cross-user leakage
function purgeLegacyProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY_BASE);
  } catch {}
}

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

// Save progress to localStorage (scoped per user, or anon)
function saveProgress(stepIndex: number, state: OnboardingState, userId: string | null) {
  localStorage.setItem(
    getStorageKey(userId),
    JSON.stringify({ stepIndex, state, savedAt: Date.now(), userId: userId ?? null })
  );
}

// Load progress from localStorage (scoped per user, or anon)
function loadProgress(userId: string | null): { stepIndex: number; state: OnboardingState } | null {
  const key = getStorageKey(userId);
  const saved = localStorage.getItem(key);
  if (!saved) return null;

  try {
    const parsed = JSON.parse(saved);
    // Guard: if a userId is encoded, it must match the requesting user
    if (parsed.userId && parsed.userId !== userId) {
      localStorage.removeItem(key);
      return null;
    }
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
function clearProgress(userId: string | null) {
  localStorage.removeItem(getStorageKey(userId));
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [savedProgress, setSavedProgress] = useState<{ stepIndex: number; state: OnboardingState } | null>(null);
  const hasCompletedOAuthRef = useRef(false);

  const oauthFlow = searchParams.get("oauth") === "google";
  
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
        setIsAuthenticated(true);
        setAuthUserId(session.user.id);
        // User is authenticated via OAuth, check if they need to complete onboarding
        const hasOnboarded = localStorage.getItem("goals360_onboarded") === "true";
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
            const progress = loadProgress(session.user.id);
            if (progress && progress.stepIndex > 0) {
              setSavedProgress(progress);
              setShowResumePrompt(true);
            }
          }
        }
      } else {
        setIsAuthenticated(false);
        setAuthUserId(null);
      }
    };
    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        setIsAuthenticated(true);
        setAuthUserId(session.user.id);
        const hasOnboarded = localStorage.getItem("goals360_onboarded") === "true";
        
        if (hasOnboarded) {
          navigate("/");
        } else {
          // Check if user has a profile in the database
          try {
            const { data: profile } = await supabase
              .from("profiles")
              .select("*")
              .eq("user_id", session.user.id)
              .single();
            
            if (profile) {
              // User has a profile, they've completed onboarding before
              localStorage.setItem("goals360_onboarded", "true");
              navigate("/");
            }
          } catch (error) {
            // Profile doesn't exist, user needs to complete onboarding
            // Stay on the onboarding page
          }
        }
      }
      if (event === "SIGNED_OUT") {
        setIsAuthenticated(false);
        setAuthUserId(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  // Check for saved progress on mount (only after we know the auth state)
  useEffect(() => {
    purgeLegacyProgress();
  }, []);

  // When auth state is known, load progress scoped to that user
  useEffect(() => {
    // If signed in, drop any anonymous draft to prevent cross-account leakage
    if (authUserId) {
      localStorage.removeItem(ANON_STORAGE_KEY);
    }
    const progress = loadProgress(authUserId);
    if (progress && progress.stepIndex > 0) {
      setSavedProgress(progress);
      setShowResumePrompt(true);
    } else {
      setSavedProgress(null);
      setShowResumePrompt(false);
    }
  }, [authUserId]);

  // Save progress on state/step change
  useEffect(() => {
    if (stepIndex > 0) {
      saveProgress(stepIndex, state, authUserId);
    }
  }, [stepIndex, state, authUserId]);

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
    clearProgress(authUserId);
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
      const minimalSteps: StepType[] = [...baseSteps, "experience", "timeCommitment", "commitment", "encouragement"];
      if (!isAuthenticated) {
        minimalSteps.push("account");
      }
      return minimalSteps;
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
    baseSteps.push("experience", "timeCommitment", "commitment", "encouragement");
    if (!isAuthenticated) {
      baseSteps.push("account");
    }
    
    return baseSteps;
  }, [state.focusAreas, isAuthenticated]);

  const currentStep = steps[stepIndex];
  const totalSteps = steps.length;
  const progress = ((stepIndex + 1) / totalSteps) * 100;
  const isSkippable = SKIPPABLE_STEPS.includes(currentStep);

  useEffect(() => {
    if (stepIndex > steps.length - 1) {
      setStepIndex(Math.max(steps.length - 1, 0));
    }
  }, [stepIndex, steps.length]);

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

  const saveProfileToDatabase = async (userId: string, profileState: OnboardingState = state) => {
    try {
      // First, check if profile already exists
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("user_id", userId)
        .single();

      const profileData = {
        user_id: userId,
        focus_areas: profileState.focusAreas,
        fitness_goal: profileState.fitnessGoal || null,
        height_value: profileState.focusAreas.includes("fitness") ? profileState.height.value : null,
        height_unit: profileState.focusAreas.includes("fitness") ? profileState.height.unit : "cm",
        current_weight_value: profileState.focusAreas.includes("fitness") ? profileState.currentWeight.value : null,
        current_weight_unit: profileState.focusAreas.includes("fitness") ? profileState.currentWeight.unit : "kg",
        target_weight_value: profileState.focusAreas.includes("fitness") ? profileState.targetWeight.value : null,
        target_weight_unit: profileState.focusAreas.includes("fitness") ? profileState.targetWeight.unit : "kg",
        activity_level: profileState.activityLevel || null,
        experience: profileState.experience || null,
        time_commitment: profileState.timeCommitment || null,
        personal_habits: profileState.personalHabits || [],
        professional_habits: profileState.professionalHabits || [],
        commitment: profileState.commitment || null,
      };

      if (existingProfile) {
        // Update existing profile
        const { error } = await supabase
          .from("profiles")
          .update(profileData)
          .eq("user_id", userId);

        if (error) {
          console.error("Error updating profile:", error);
          throw new Error(`Failed to update profile: ${error.message}`);
        }
      } else {
        // Insert new profile
        const { error } = await supabase
          .from("profiles")
          .insert(profileData);

        if (error) {
          console.error("Error inserting profile:", error);
          throw new Error(`Failed to save profile: ${error.message}`);
        }
      }
    } catch (error: any) {
      console.error("Error in saveProfileToDatabase:", error);
      throw error;
    }
  };

  const completeOnboarding = async (userId: string, profileState: OnboardingState = state) => {
    await saveProfileToDatabase(userId, profileState);
    localStorage.setItem("goals360_preferences", JSON.stringify(profileState));
    localStorage.setItem("goals360_onboarded", "true");
    clearProgress(userId);
    // Also clear any anon draft now that this user has finished onboarding
    localStorage.removeItem(ANON_STORAGE_KEY);
    toast.success("Welcome to GOALS360!");
    navigate("/");
  };

  const handleNext = async () => {
    if (stepIndex < totalSteps - 1) {
      setDirection(1);
      setStepIndex(stepIndex + 1);
      return;
    }
    if (isAuthenticated) {
      if (!authUserId) {
        toast.error("We couldn't confirm your account. Please try again.");
        return;
      }
      await handleAuthComplete(authUserId, false);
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

  const handleAuthComplete = async (userId: string, isSignIn: boolean = false) => {
    setIsLoading(true);
    try {
      if (isSignIn) {
        // For sign-in, skip onboarding and go directly to home
        localStorage.setItem("goals360_onboarded", "true");
        toast.success("Welcome back to GOALS360!");
        navigate("/");
      } else {
        // For sign-up, complete onboarding profile and continue flow
        await completeOnboarding(userId);
      }
    } catch (error) {
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!oauthFlow || !isAuthenticated || !authUserId || hasCompletedOAuthRef.current) return;
    hasCompletedOAuthRef.current = true;
    const progress = loadProgress(authUserId);
    const profileState = progress?.state || state;
    completeOnboarding(authUserId, profileState).catch(() => {
      hasCompletedOAuthRef.current = false;
      toast.error("Failed to finish onboarding. Please try again.");
    });
  }, [oauthFlow, isAuthenticated, authUserId, state]);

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
            initialMode={searchParams.get("mode") === "signin" ? "signin" : "signup"}
            allowModeSwitch={searchParams.get("mode") === "signin"}
          />
        );
      default:
        return null;
    }
  };

  const getButtonText = () => {
    if (currentStep === "encouragement" && isAuthenticated) return "Finish Setup";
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
              disabled={!canProceed() || isLoading}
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
  onBack,
  initialMode = "signup",
  allowModeSwitch = true
}: { 
  onAuthComplete: (userId: string, isSignIn: boolean) => void;
  isLoading: boolean;
  onBack: () => void;
  initialMode?: "signup" | "signin";
  allowModeSwitch?: boolean;
}) {
  const [mode, setMode] = useState<"signup" | "signin">(initialMode);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showVerifyScreen, setShowVerifyScreen] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!allowModeSwitch && mode !== "signup") {
      setMode("signup");
    }
  }, [allowModeSwitch, mode]);

  const activeEmail = email || forgotEmail;

  const emailValid = useMemo(() => {
    if (!activeEmail) return false;
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(activeEmail);
  }, [activeEmail]);

  const passwordRules = useMemo(() => {
    return {
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*]/.test(password),
    };
  }, [password]);

  const allPasswordRulesMet =
    passwordRules.length &&
    passwordRules.upper &&
    passwordRules.lower &&
    passwordRules.number &&
    passwordRules.special;

  const passwordsMatch = mode === "signup" ? password === repeatPassword && repeatPassword.length > 0 : true;

  const canSubmit = useMemo(() => {
    if (mode === "signup") {
      return emailValid && allPasswordRulesMet && passwordsMatch && !isSubmitting && !isLoading;
    }
    return emailValid && password.length > 0 && !isSubmitting && !isLoading;
  }, [mode, emailValid, allPasswordRulesMet, passwordsMatch, password.length, isSubmitting, isLoading]);

  const triggerHaptic = async () => {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      // ignore
    }
  };

  const handleModeChange = (nextMode: "signup" | "signin") => {
    if (!allowModeSwitch) return;
    if (mode === nextMode) return;
    setMode(nextMode);
    setErrorMessage(null);
    triggerHaptic();
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    await triggerHaptic();
    try {
      let redirectTo = `${window.location.origin}/onboarding?oauth=google`;
      if (Capacitor.isNativePlatform()) {
        redirectTo = `com.goals360.app://onboarding?oauth=google`;
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) throw error;
      // Note: For Google OAuth, we'll check auth state in the main component
    } catch (error: any) {
      toast.error(error.message || "Failed to sign in with Google");
      setIsSubmitting(false);
    }
  };

  const handleSignup = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    await triggerHaptic();

    try {
      const redirectTo = `${window.location.origin}/`;
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: fullName ? { full_name: fullName } : undefined,
        },
      });
      if (error) throw error;
      setShowVerifyScreen(true);
    } catch (error: any) {
      const rawMsg = (error?.message || "").toString();
      const lower = rawMsg.toLowerCase();
      if (lower.includes("already registered") || lower.includes("user already")) {
        setErrorMessage("Email already registered. Try signing in.");
        setMode("signin");
      } else if (lower.includes("pwned") || lower.includes("breach") || lower.includes("compromised")) {
        setErrorMessage("This password has appeared in a known data breach. Please choose a different one.");
      } else if (lower.includes("weak") || lower.includes("should contain") || lower.includes("at least")) {
        setErrorMessage(rawMsg);
      } else if (lower.includes("password")) {
        setErrorMessage(rawMsg || "There was a problem with your password. Please try a different one.");
      } else {
        setErrorMessage(rawMsg || "Authentication failed");
      }
      setIsSubmitting(false);
    }
  };

  const handleSignin = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    await triggerHaptic();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      if (data.user) {
        onAuthComplete(data.user.id, true);
      }
    } catch (error: any) {
      const msg = (error?.message || "Authentication failed").toLowerCase();
      if (msg.includes("email not confirmed") || msg.includes("confirm")) {
        setErrorMessage("Please verify your email to continue.");
        setShowVerifyScreen(true);
      } else if (msg.includes("invalid login") || msg.includes("invalid email or password")) {
        setErrorMessage("Email or password didnt match. Try again.");
      } else {
        setErrorMessage(error.message || "Authentication failed");
      }
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!emailValid) {
      setErrorMessage("Please enter a valid email.");
      return;
    }
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(activeEmail, {
        redirectTo,
      });
      if (error) throw error;
      setForgotSent(true);
      toast.success("Check your email for reset instructions.");
    } catch (error: any) {
      setErrorMessage(error.message || "Could not send reset link.");
    }
    setIsSubmitting(false);
  };

  const handleResendVerification = async () => {
    if (!emailValid) return;
    setResendLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
      });
      if (error) throw error;
      toast.success("Verification email resent");
    } catch (error: any) {
      toast.error(error.message || "Could not resend email");
    }
    setResendLoading(false);
  };

  const handleAlreadyVerified = async () => {
    if (!email || !password) return;
    await handleSignin();
  };

  const renderPasswordRule = (label: string, met: boolean, key: string) => (
    <motion.div
      key={key}
      layout
      className="flex items-center gap-2 text-xs text-muted-foreground"
      initial={false}
      animate={{ opacity: met ? 1 : 0.7, x: met ? 0 : 0 }}
      transition={{ duration: 0.12 }}
    >
      <div
        className={`w-4 h-4 rounded-full flex items-center justify-center border ${
          met ? "border-cyan-400 bg-cyan-500/20" : "border-border"
        }`}
      >
        {met && <Check className="w-3 h-3 text-cyan-300" />}
      </div>
      <span>{label}</span>
    </motion.div>
  );

  if (showVerifyScreen) {
    return (
      <div className="pt-8 min-h-screen flex flex-col">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowVerifyScreen(false)}
          className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </motion.button>

        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 mb-6 rounded-2xl gradient-primary flex items-center justify-center shadow-lg"
          >
            <Mail className="w-10 h-10 text-primary-foreground" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold text-foreground mb-2"
          >
            Verify your email
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-muted-foreground mb-6 max-w-sm"
          >
            Before you start, we sent an activation link to:
            <br />
            <span className="text-foreground font-medium break-all">{email}</span>
          </motion.p>

          <div className="w-full space-y-3 max-w-sm">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                if (!email) return;
                window.location.href = `mailto:${email}`;
              }}
              className="w-full py-3.5 px-6 rounded-2xl text-sm font-semibold gradient-primary text-primary-foreground flex items-center justify-center gap-2"
            >
              Open Email App
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={resendLoading}
              onClick={handleResendVerification}
              className="w-full py-3.5 px-6 rounded-2xl text-sm font-semibold bg-card/60 border border-border flex items-center justify-center gap-2 text-foreground disabled:opacity-60"
            >
              {resendLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Resend Email</span>
            </motion.button>

            <button
              onClick={() => setShowVerifyScreen(false)}
              className="w-full text-xs text-muted-foreground underline mt-1"
            >
              Change Email
            </button>

            <button
              onClick={handleAlreadyVerified}
              className="w-full text-xs text-primary mt-2"
            >
              I already verified
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showForgotPassword) {
    return (
      <div className="pt-8 min-h-screen flex flex-col">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setShowForgotPassword(false);
            setForgotSent(false);
            setErrorMessage(null);
          }}
          className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </motion.button>

        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold text-foreground mb-2"
          >
            Forgot password?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-muted-foreground mb-6 max-w-sm"
          >
            Enter the email associated with your account and well send you a reset link.
          </motion.p>

          <div className="w-full max-w-sm space-y-4 text-left">
            <label className="text-xs text-muted-foreground">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-4 py-3 rounded-2xl bg-white/5 border border-border/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow"
              />
            </div>

            {errorMessage && (
              <p className="text-xs text-red-400/80">{errorMessage}</p>
            )}

            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={isSubmitting || !emailValid}
              onClick={handleForgotPassword}
              className="w-full py-3.5 px-6 rounded-2xl text-sm font-semibold gradient-primary text-primary-foreground flex items-center justify-center gap-2 disabled:opacity-45"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>Send reset link</span>
            </motion.button>

            {forgotSent && (
              <p className="text-xs text-emerald-300/80 mt-2">
                Check your email for reset instructions.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-8 min-h-screen flex flex-col">
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        whileTap={{ scale: 0.95 }}
        onClick={onBack}
        className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors mb-4"
      >
        <ArrowLeft className="w-5 h-5 text-muted-foreground" />
      </motion.button>

      <div className="flex-1 flex flex-col px-6 pb-8">
        {/* Segmented control */}
        {allowModeSwitch && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-full bg-white/5 p-1 flex items-center mb-4"
          >
            {["signup", "signin"].map((key) => {
              const value = key as "signup" | "signin";
              const active = mode === value;
              return (
                <motion.button
                  key={value}
                  layout
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleModeChange(value)}
                  className={`flex-1 py-2.5 text-sm font-medium rounded-full relative z-10 ${
                    active ? "text-slate-900" : "text-muted-foreground"
                  }`}
                  transition={{ duration: 0.2 }}
                >
                  {value === "signup" ? "Sign Up" : "Sign In"}
                  {active && (
                    <motion.div
                      layoutId="auth-segment"
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 shadow-lg"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {/* Auth content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="flex-1 flex flex-col gap-4"
          >
            {mode === "signup" && (
              <>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground">Full name (optional)</label>
                    <div className="relative mt-1">
                      <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="How should we call you?"
                        className="w-full pl-9 pr-4 py-3 rounded-2xl bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-400/35 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground">Email</label>
                    <div className="relative mt-1">
                      <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={`w-full pl-9 pr-4 py-3 rounded-2xl bg-white/5 border ${
                          email && !emailValid ? "border-red-500/35" : "border-white/10"
                        } focus:outline-none focus:ring-2 focus:ring-cyan-400/35 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow`}
                      />
                    </div>
                    {email && !emailValid && (
                      <p className="text-xs text-red-400/80 mt-1">Please enter a valid email.</p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground">Password</label>
                    <div className="relative mt-1">
                      <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a secure password"
                        className="w-full pl-9 pr-4 py-3 rounded-2xl bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-400/35 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground">Repeat password</label>
                    <div className="relative mt-1">
                      <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={repeatPassword}
                        onChange={(e) => setRepeatPassword(e.target.value)}
                        placeholder="Type it again"
                        className={`w-full pl-9 pr-4 py-3 rounded-2xl bg-white/5 border ${
                          repeatPassword && !passwordsMatch ? "border-red-500/35" : "border-white/10"
                        } focus:outline-none focus:ring-2 focus:ring-cyan-400/35 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow`}
                      />
                    </div>
                    {repeatPassword && !passwordsMatch && (
                      <p className="text-xs text-red-400/80 mt-1">Passwords dont match</p>
                    )}
                  </div>
                </div>

                <div className="mt-1 rounded-2xl bg-white/3 border border-white/10 px-4 py-3 space-y-1.5">
                  {renderPasswordRule("8+ characters", passwordRules.length, "len")}
                  {renderPasswordRule("Uppercase letter", passwordRules.upper, "upper")}
                  {renderPasswordRule("Lowercase letter", passwordRules.lower, "lower")}
                  {renderPasswordRule("Number", passwordRules.number, "num")}
                  {renderPasswordRule("Special character", passwordRules.special, "special")}
                </div>

                {errorMessage && (
                  <p className="text-xs text-red-400/80 mt-1">{errorMessage}</p>
                )}

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSignup}
                  disabled={!canSubmit}
                  className={`mt-1 w-full py-3.5 px-6 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                    canSubmit
                      ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg"
                      : "bg-white/5 text-muted-foreground opacity-45"
                  }`}
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                  <span>Create Account</span>
                </motion.button>
              </>
            )}

            {mode === "signin" && (
              <>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground">Email</label>
                    <div className="relative mt-1">
                      <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={`w-full pl-9 pr-4 py-3 rounded-2xl bg-white/5 border ${
                          email && !emailValid ? "border-red-500/35" : "border-white/10"
                        } focus:outline-none focus:ring-2 focus:ring-cyan-400/35 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow`}
                      />
                    </div>
                    {email && !emailValid && (
                      <p className="text-xs text-red-400/80 mt-1">Please enter a valid email.</p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground">Password</label>
                    <div className="relative mt-1">
                      <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Your password"
                        className="w-full pl-9 pr-4 py-3 rounded-2xl bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-400/35 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow"
                      />
                    </div>
                  </div>
                </div>

                {errorMessage && (
                  <p className="text-xs text-red-400/80 mt-1">{errorMessage}</p>
                )}

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSignin}
                  disabled={!canSubmit}
                  className={`mt-1 w-full py-3.5 px-6 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                    canSubmit
                      ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg"
                      : "bg-white/5 text-muted-foreground opacity-45"
                  }`}
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                  <span>Sign In</span>
                </motion.button>

                <button
                  onClick={() => {
                    setShowForgotPassword(true);
                    setForgotEmail(email);
                  }}
                  className="mt-2 text-xs text-primary text-left"
                >
                  Forgot password?
                </button>
              </>
            )}

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-border/40" />
                <span className="text-xs text-muted-foreground font-semibold">OR</span>
                <div className="flex-1 h-px bg-border/40" />
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleGoogleSignIn}
                disabled={isSubmitting || isLoading}
                className="w-full py-3.5 px-6 rounded-2xl text-sm font-semibold bg-white/5 border border-white/10 flex items-center justify-center gap-3 text-foreground disabled:opacity-45"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>Continue with Google</span>
              </motion.button>

              <p className="text-[10px] text-center text-muted-foreground">
                By continuing, you agree to the Terms of Service and Privacy Policy.
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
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
        Welcome to GOALS360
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
