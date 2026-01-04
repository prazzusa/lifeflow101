import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, ArrowRight, Check, Sparkles, 
  Dumbbell, Brain, Briefcase, Scale, Heart, 
  Zap, Clock, Moon, Target, Smartphone,
  Focus, Calendar, TrendingUp, BookOpen,
  Flame, RefreshCw, Building2, Lightbulb
} from "lucide-react";
import { MobileLayout } from "@/components/ui/mobile-layout";

// Types
type FocusArea = "fitness" | "personal" | "professional";
type FitnessGoal = "lose" | "maintain" | "gain" | "health" | "consistency";
type ActivityLevel = "sedentary" | "light" | "moderate" | "very";
type Experience = "fresh" | "struggled" | "rebuilding" | "disciplined";
type TimeCommitment = "5min" | "10min" | "20min" | "flexible";
type PersonalHabit = "sleep" | "morning" | "stress" | "screentime";
type ProfessionalHabit = "focus" | "schedule" | "goals" | "skills";
type Commitment = "yes" | "small";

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
}

const TOTAL_STEPS = 12;

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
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
  });

  const progress = (step / TOTAL_STEPS) * 100;

  const canProceed = (): boolean => {
    switch (step) {
      case 1: return true; // Welcome, always can proceed
      case 2: return state.focusAreas.length > 0 && state.focusAreas.length <= 3;
      case 3: return state.fitnessGoal !== null;
      case 4: return state.height.value > 0;
      case 5: return state.currentWeight.value > 0;
      case 6: return state.targetWeight.value > 0;
      case 7: return state.activityLevel !== null;
      case 8: return state.experience !== null;
      case 9: return state.timeCommitment !== null;
      case 10: return state.personalHabits.length > 0 || state.professionalHabits.length > 0;
      case 11: return state.commitment !== null;
      case 12: return true; // Encouragement screen
      default: return false;
    }
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      setStep(step + 1);
    } else {
      // Save and complete onboarding
      localStorage.setItem("lifeflow_preferences", JSON.stringify(state));
      localStorage.setItem("lifeflow_onboarded", "true");
      navigate("/");
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      navigate("/welcome");
    }
  };

  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col bg-background">
        {/* Header with progress */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handleBack}
              className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </button>
            
            <span className="text-sm text-muted-foreground font-medium">
              {step} of {TOTAL_STEPS}
            </span>

            <div className="w-10" />
          </div>
          
          {/* Progress bar */}
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full gradient-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="px-6 pb-32"
            >
              {step === 1 && <WelcomeVisionStep />}
              {step === 2 && <FocusSelectionStep state={state} setState={setState} />}
              {step === 3 && <FitnessGoalStep state={state} setState={setState} />}
              {step === 4 && <HeightStep state={state} setState={setState} />}
              {step === 5 && <CurrentWeightStep state={state} setState={setState} />}
              {step === 6 && <TargetWeightStep state={state} setState={setState} />}
              {step === 7 && <ActivityLevelStep state={state} setState={setState} />}
              {step === 8 && <ExperienceStep state={state} setState={setState} />}
              {step === 9 && <TimeCommitmentStep state={state} setState={setState} />}
              {step === 10 && <HabitFocusStep state={state} setState={setState} />}
              {step === 11 && <CommitmentStep state={state} setState={setState} />}
              {step === 12 && <EncouragementStep />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Fixed CTA */}
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleNext}
            disabled={!canProceed()}
            className={`w-full py-4 px-6 rounded-2xl text-lg font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${
              canProceed()
                ? "gradient-primary text-primary-foreground shadow-lg"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {step === 12 ? "Start My First Habit" : step === 1 ? "Let's Begin" : "Continue"}
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </MobileLayout>
  );
}

// Step Components
function WelcomeVisionStep() {
  return (
    <div className="pt-8 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="w-24 h-24 mx-auto mb-8 rounded-3xl gradient-primary flex items-center justify-center shadow-xl"
      >
        <Sparkles className="w-12 h-12 text-primary-foreground" />
      </motion.div>
      
      <h1 className="text-3xl font-bold text-foreground mb-4">
        Welcome to LifeFlow
      </h1>
      <p className="text-lg text-muted-foreground leading-relaxed max-w-sm mx-auto">
        Let's personalize your experience. This will help us create a plan that fits your life perfectly.
      </p>
      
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
            transition={{ delay: 0.4 + i * 0.1 }}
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

function FocusSelectionStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  const options = [
    { id: "fitness" as FocusArea, icon: Dumbbell, label: "Physical fitness & health", color: "text-fitness" },
    { id: "personal" as FocusArea, icon: Brain, label: "Personal habits (sleep, focus, routine)", color: "text-habits" },
    { id: "professional" as FocusArea, icon: Briefcase, label: "Professional habits (productivity, goals)", color: "text-finance" },
  ];

  const toggle = (id: FocusArea) => {
    setState(prev => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(id)
        ? prev.focusAreas.filter(a => a !== id)
        : prev.focusAreas.length < 3 ? [...prev.focusAreas, id] : prev.focusAreas,
    }));
  };

  return (
    <div className="pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-2">
        What do you want to improve most right now?
      </h1>
      <p className="text-muted-foreground mb-8">Select up to 3 areas</p>
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label, color }) => {
          const isSelected = state.focusAreas.includes(id);
          return (
            <SelectableCard
              key={id}
              isSelected={isSelected}
              onSelect={() => toggle(id)}
              icon={<Icon className={`w-6 h-6 ${isSelected ? color : "text-muted-foreground"}`} />}
              label={label}
            />
          );
        })}
      </div>
    </div>
  );
}

function FitnessGoalStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  const options = [
    { id: "lose" as FitnessGoal, icon: Scale, label: "Lose weight" },
    { id: "maintain" as FitnessGoal, icon: Heart, label: "Maintain weight" },
    { id: "gain" as FitnessGoal, icon: Dumbbell, label: "Gain muscle" },
    { id: "health" as FitnessGoal, icon: Zap, label: "Improve overall health" },
    { id: "consistency" as FitnessGoal, icon: RefreshCw, label: "Build consistency" },
  ];

  return (
    <div className="pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-2">
        What is your main fitness goal?
      </h1>
      <p className="text-muted-foreground mb-8">Choose one primary goal</p>
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label }) => (
          <SelectableCard
            key={id}
            isSelected={state.fitnessGoal === id}
            onSelect={() => setState(prev => ({ ...prev, fitnessGoal: id }))}
            icon={<Icon className={`w-6 h-6 ${state.fitnessGoal === id ? "text-primary" : "text-muted-foreground"}`} />}
            label={label}
          />
        ))}
      </div>
    </div>
  );
}

function HeightStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  return (
    <div className="pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-2">
        How tall are you?
      </h1>
      <p className="text-muted-foreground mb-8">This helps personalize your plan</p>
      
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
    </div>
  );
}

function CurrentWeightStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  return (
    <div className="pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-2">
        What's your current weight?
      </h1>
      <p className="text-muted-foreground mb-8">We'll use this to track your progress</p>
      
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
    </div>
  );
}

function TargetWeightStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  return (
    <div className="pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-2">
        What's your target weight?
      </h1>
      <p className="text-muted-foreground mb-8">
        This helps us personalize your plan—not judge progress.
      </p>
      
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
    </div>
  );
}

function ActivityLevelStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  const options = [
    { id: "sedentary" as ActivityLevel, label: "Mostly sedentary", desc: "Desk job, little exercise" },
    { id: "light" as ActivityLevel, label: "Lightly active", desc: "Light exercise 1-3 days/week" },
    { id: "moderate" as ActivityLevel, label: "Moderately active", desc: "Moderate exercise 3-5 days/week" },
    { id: "very" as ActivityLevel, label: "Very active", desc: "Hard exercise 6-7 days/week" },
  ];

  return (
    <div className="pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-2">
        How active are you on a typical day?
      </h1>
      <p className="text-muted-foreground mb-8">Be honest—we'll adjust as you grow</p>
      
      <div className="space-y-3">
        {options.map(({ id, label, desc }) => (
          <SelectableCard
            key={id}
            isSelected={state.activityLevel === id}
            onSelect={() => setState(prev => ({ ...prev, activityLevel: id }))}
            label={label}
            description={desc}
          />
        ))}
      </div>
    </div>
  );
}

function ExperienceStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  const options = [
    { id: "fresh" as Experience, icon: Sparkles, label: "I'm starting fresh", desc: "New to building habits" },
    { id: "struggled" as Experience, icon: RefreshCw, label: "I've tried before but struggled", desc: "Looking for a better approach" },
    { id: "rebuilding" as Experience, icon: Building2, label: "I'm rebuilding consistency", desc: "Getting back on track" },
    { id: "disciplined" as Experience, icon: Target, label: "I'm disciplined but want structure", desc: "Need a system to follow" },
  ];

  return (
    <div className="pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-2">
        Which best describes you?
      </h1>
      <p className="text-muted-foreground mb-8">There's no wrong answer</p>
      
      <div className="space-y-3">
        {options.map(({ id, icon: Icon, label, desc }) => (
          <SelectableCard
            key={id}
            isSelected={state.experience === id}
            onSelect={() => setState(prev => ({ ...prev, experience: id }))}
            icon={<Icon className={`w-6 h-6 ${state.experience === id ? "text-primary" : "text-muted-foreground"}`} />}
            label={label}
            description={desc}
          />
        ))}
      </div>
    </div>
  );
}

function TimeCommitmentStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  const options = [
    { id: "5min" as TimeCommitment, label: "5 minutes", icon: Clock },
    { id: "10min" as TimeCommitment, label: "10 minutes", icon: Clock },
    { id: "20min" as TimeCommitment, label: "20 minutes", icon: Clock },
    { id: "flexible" as TimeCommitment, label: "Flexible", icon: Zap },
  ];

  return (
    <div className="pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-2">
        How much time can you realistically commit each day?
      </h1>
      <p className="text-muted-foreground mb-8">
        Small actions done daily beat perfect plans.
      </p>
      
      <div className="grid grid-cols-2 gap-3">
        {options.map(({ id, label, icon: Icon }) => (
          <motion.button
            key={id}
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

function HabitFocusStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  const personalOptions = [
    { id: "sleep" as PersonalHabit, icon: Moon, label: "Better sleep" },
    { id: "morning" as PersonalHabit, icon: Flame, label: "Morning routine" },
    { id: "stress" as PersonalHabit, icon: Heart, label: "Stress management" },
    { id: "screentime" as PersonalHabit, icon: Smartphone, label: "Screen-time control" },
  ];

  const professionalOptions = [
    { id: "focus" as ProfessionalHabit, icon: Focus, label: "Focus & deep work" },
    { id: "schedule" as ProfessionalHabit, icon: Calendar, label: "Consistent work schedule" },
    { id: "goals" as ProfessionalHabit, icon: TrendingUp, label: "Goal tracking" },
    { id: "skills" as ProfessionalHabit, icon: BookOpen, label: "Skill development" },
  ];

  const togglePersonal = (id: PersonalHabit) => {
    setState(prev => ({
      ...prev,
      personalHabits: prev.personalHabits.includes(id)
        ? prev.personalHabits.filter(h => h !== id)
        : [...prev.personalHabits, id],
    }));
  };

  const toggleProfessional = (id: ProfessionalHabit) => {
    setState(prev => ({
      ...prev,
      professionalHabits: prev.professionalHabits.includes(id)
        ? prev.professionalHabits.filter(h => h !== id)
        : [...prev.professionalHabits, id],
    }));
  };

  return (
    <div className="pt-6">
      <h1 className="text-2xl font-bold text-foreground mb-2">
        Which habits matter most to you?
      </h1>
      <p className="text-muted-foreground mb-6">Select all that apply</p>
      
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Personal</h3>
          <div className="grid grid-cols-2 gap-2">
            {personalOptions.map(({ id, icon: Icon, label }) => {
              const isSelected = state.personalHabits.includes(id);
              return (
                <motion.button
                  key={id}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => togglePersonal(id)}
                  className={`p-3 rounded-xl flex items-center gap-2 transition-all ${
                    isSelected
                      ? "glass-elevated border-2 border-habits"
                      : "glass-card border-2 border-transparent"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isSelected ? "text-habits" : "text-muted-foreground"}`} />
                  <span className={`text-sm ${isSelected ? "text-foreground" : "text-muted-foreground"}`}>
                    {label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Professional</h3>
          <div className="grid grid-cols-2 gap-2">
            {professionalOptions.map(({ id, icon: Icon, label }) => {
              const isSelected = state.professionalHabits.includes(id);
              return (
                <motion.button
                  key={id}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleProfessional(id)}
                  className={`p-3 rounded-xl flex items-center gap-2 transition-all ${
                    isSelected
                      ? "glass-elevated border-2 border-finance"
                      : "glass-card border-2 border-transparent"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isSelected ? "text-finance" : "text-muted-foreground"}`} />
                  <span className={`text-sm ${isSelected ? "text-foreground" : "text-muted-foreground"}`}>
                    {label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function CommitmentStep({ state, setState }: { state: OnboardingState; setState: React.Dispatch<React.SetStateAction<OnboardingState>> }) {
  return (
    <div className="pt-6 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center"
      >
        <Lightbulb className="w-10 h-10 text-primary" />
      </motion.div>
      
      <h1 className="text-2xl font-bold text-foreground mb-2">
        One final question...
      </h1>
      <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
        Can you commit to showing up for yourself daily—even when motivation is low?
      </p>
      
      <div className="space-y-3">
        <motion.button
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

function EncouragementStep() {
  return (
    <div className="pt-10 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", damping: 15 }}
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
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="glass-card rounded-2xl p-5 text-left"
      >
        <h3 className="font-semibold text-foreground mb-3">Your first day includes:</h3>
        <div className="space-y-3">
          {[
            { icon: Dumbbell, text: "5-10 min movement", color: "text-fitness" },
            { icon: Moon, text: "One simple personal habit", color: "text-habits" },
            { icon: Focus, text: "One focused task", color: "text-finance" },
          ].map(({ icon: Icon, text, color }, i) => (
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
          <button
            key={u}
            onClick={() => onUnitChange(u)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              unit === u
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {u}
          </button>
        ))}
      </div>

      {/* Value display */}
      <div className="text-center mb-8">
        <span className="text-6xl font-bold text-foreground">{value}</span>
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
        <button
          onClick={() => onChange(Math.max(min, value - step))}
          className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-2xl text-muted-foreground hover:bg-muted/80 transition-colors"
        >
          −
        </button>
        <button
          onClick={() => onChange(Math.min(max, value + step))}
          className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-2xl text-muted-foreground hover:bg-muted/80 transition-colors"
        >
          +
        </button>
      </div>
    </div>
  );
}
