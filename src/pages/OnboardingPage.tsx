import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, User, Briefcase, Dumbbell, Wallet, Sparkles, LayoutList, Wand2 } from "lucide-react";
import { MobileLayout } from "@/components/ui/mobile-layout";

type LifeArea = "personal" | "professional" | "fitness" | "financial";
type SupportStyle = "calm" | "structured" | "automated";

interface OnboardingState {
  lifeAreas: LifeArea[];
  supportStyle: SupportStyle | null;
}

const lifeAreaOptions = [
  { id: "personal" as LifeArea, icon: User, label: "Personal", description: "Habits, wellness, relationships" },
  { id: "professional" as LifeArea, icon: Briefcase, label: "Professional", description: "Work, career, productivity" },
  { id: "fitness" as LifeArea, icon: Dumbbell, label: "Fitness", description: "Movement, exercise, health" },
  { id: "financial" as LifeArea, icon: Wallet, label: "Financial", description: "Spending, saving, goals" },
];

const supportOptions = [
  { id: "calm" as SupportStyle, icon: Sparkles, label: "Calm & Minimal", description: "Gentle nudges, less notifications" },
  { id: "structured" as SupportStyle, icon: LayoutList, label: "Structured & Guided", description: "Clear goals, regular check-ins" },
  { id: "automated" as SupportStyle, icon: Wand2, label: "Smart & Automated", description: "AI-powered suggestions, auto-tracking" },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [state, setState] = useState<OnboardingState>({
    lifeAreas: [],
    supportStyle: null,
  });

  const toggleLifeArea = (area: LifeArea) => {
    setState(prev => ({
      ...prev,
      lifeAreas: prev.lifeAreas.includes(area)
        ? prev.lifeAreas.filter(a => a !== area)
        : [...prev.lifeAreas, area],
    }));
  };

  const selectSupportStyle = (style: SupportStyle) => {
    setState(prev => ({ ...prev, supportStyle: style }));
  };

  const handleNext = () => {
    if (step === 1 && state.lifeAreas.length > 0) {
      setStep(2);
    } else if (step === 2 && state.supportStyle) {
      // Save preferences to localStorage
      localStorage.setItem("lifeflow_preferences", JSON.stringify(state));
      localStorage.setItem("lifeflow_onboarded", "true");
      navigate("/");
    }
  };

  const canProceed = step === 1 ? state.lifeAreas.length > 0 : state.supportStyle !== null;

  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => step === 1 ? navigate("/welcome") : setStep(1)}
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          
          {/* Progress dots */}
          <div className="flex gap-2">
            {[1, 2].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step ? "w-6 bg-primary" : s < step ? "w-1.5 bg-primary" : "w-1.5 bg-muted"
                }`}
              />
            ))}
          </div>

          <div className="w-10" /> {/* Spacer */}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              <h1 className="text-display text-foreground mb-2">
                What do you want to improve?
              </h1>
              <p className="text-body text-muted-foreground mb-8">
                Select all that apply. You can change this later.
              </p>

              <div className="space-y-3">
                {lifeAreaOptions.map((option) => {
                  const isSelected = state.lifeAreas.includes(option.id);
                  const Icon = option.icon;

                  return (
                    <motion.button
                      key={option.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleLifeArea(option.id)}
                      className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all duration-200 ${
                        isSelected
                          ? "glass-elevated border-2 border-primary"
                          : "glass-card border-2 border-transparent"
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isSelected ? "bg-primary/10" : "bg-muted"
                      }`}>
                        <Icon className={`w-6 h-6 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                      </div>
                      
                      <div className="flex-1 text-left">
                        <h3 className="text-body font-medium text-foreground">{option.label}</h3>
                        <p className="text-micro text-muted-foreground">{option.description}</p>
                      </div>

                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected ? "border-primary bg-primary" : "border-muted"
                      }`}>
                        {isSelected && <Check className="w-4 h-4 text-primary-foreground" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              <h1 className="text-display text-foreground mb-2">
                How should we support you?
              </h1>
              <p className="text-body text-muted-foreground mb-8">
                Choose your preferred experience style.
              </p>

              <div className="space-y-3">
                {supportOptions.map((option) => {
                  const isSelected = state.supportStyle === option.id;
                  const Icon = option.icon;

                  return (
                    <motion.button
                      key={option.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => selectSupportStyle(option.id)}
                      className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all duration-200 ${
                        isSelected
                          ? "glass-elevated border-2 border-primary"
                          : "glass-card border-2 border-transparent"
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isSelected ? "bg-primary/10" : "bg-muted"
                      }`}>
                        <Icon className={`w-6 h-6 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                      </div>
                      
                      <div className="flex-1 text-left">
                        <h3 className="text-body font-medium text-foreground">{option.label}</h3>
                        <p className="text-micro text-muted-foreground">{option.description}</p>
                      </div>

                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected ? "border-primary bg-primary" : "border-muted"
                      }`}>
                        {isSelected && <Check className="w-4 h-4 text-primary-foreground" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8"
        >
          <button
            onClick={handleNext}
            disabled={!canProceed}
            className={`w-full py-4 px-6 rounded-2xl text-body-lg font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${
              canProceed
                ? "gradient-primary text-primary-foreground shadow-lg"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {step === 2 ? "Start My Journey" : "Continue"}
            <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    </MobileLayout>
  );
}