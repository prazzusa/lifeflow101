import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { X, ArrowRight, ArrowLeft, Sparkles, Target, CheckCircle2, Star } from "lucide-react";

interface TourStep {
  id: string;
  title: string;
  description: string;
  targetSelector?: string;
  position?: "top" | "bottom" | "left" | "right" | "center";
  icon?: React.ReactNode;
  motivational?: string;
}

const tourSteps: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to LifeFlow! 🎉",
    description: "Let's take a quick tour to help you get the most out of your journey.",
    position: "center",
    icon: <Sparkles className="w-8 h-8 text-primary" />,
    motivational: "Every great journey begins with a single step. You're about to discover how LifeFlow can transform your daily routine!"
  },
  {
    id: "habits",
    title: "Track Your Habits 📋",
    description: "The 'Today's Habits' section helps you stay consistent with your daily routines. Mark habits as complete to track your progress.",
    targetSelector: "[data-tour='habits']",
    position: "bottom",
    icon: <Target className="w-6 h-6 text-primary" />,
    motivational: "Small daily habits lead to big transformations. You've got this! 💪"
  },
  {
    id: "life-ring",
    title: "Your Life Ring 🌟",
    description: "This visual shows your overall progress across habits, fitness, and focus areas. Watch it grow as you complete more activities!",
    targetSelector: "[data-tour='life-ring']",
    position: "bottom",
    icon: <Star className="w-6 h-6 text-primary" />,
    motivational: "Progress isn't always linear, but every step forward counts! ✨"
  },
  {
    id: "fitness",
    title: "Fitness Tracking 💪",
    description: "Log your workouts, track nutrition, and record your weight to see your fitness journey unfold.",
    targetSelector: "[data-tour='fitness']",
    position: "bottom",
    icon: <Target className="w-6 h-6 text-success" />,
    motivational: "Your body can do it. It's your mind you need to convince. Keep pushing! 🏃"
  },
  {
    id: "bottom-nav",
    title: "Navigation Made Easy 🧭",
    description: "Use the bottom navigation to explore different sections: Today, Fitness, Finance, and Discover.",
    targetSelector: "[data-tour='bottom-nav']",
    position: "top",
    icon: <CheckCircle2 className="w-6 h-6 text-primary" />,
    motivational: "Explore freely! Each section offers unique tools to help you grow. 🌱"
  },
  {
    id: "floating-button",
    title: "Quick Actions ⚡",
    description: "The floating action button gives you quick access to add habits, log activities, and more.",
    targetSelector: "[data-tour='floating-button']",
    position: "left",
    icon: <Sparkles className="w-6 h-6 text-accent" />,
    motivational: "Quick actions help you stay consistent. Use them to capture moments of motivation! 🚀"
  },
  {
    id: "complete",
    title: "You're All Set! 🎊",
    description: "You now know the basics of LifeFlow. Start building your habits and watch your progress grow!",
    position: "center",
    icon: <CheckCircle2 className="w-8 h-8 text-success" />,
    motivational: "The best time to start was yesterday. The second best time is now. Let's make today count! 🌟"
  },
];

interface InteractiveTourProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InteractiveTour({ isOpen, onClose }: InteractiveTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [highlightedElement, setHighlightedElement] = useState<HTMLElement | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const step = tourSteps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === tourSteps.length - 1;

  useEffect(() => {
    if (!isOpen) return;

    // Reset to first step when tour opens
    setCurrentStep(0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !step.targetSelector) {
      setHighlightedElement(null);
      return;
    }

    // Find and highlight the target element
    const element = document.querySelector(step.targetSelector) as HTMLElement;
    if (element) {
      setHighlightedElement(element);
      
      // Scroll element into view
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      setHighlightedElement(null);
    }
  }, [currentStep, isOpen, step.targetSelector]);

  const handleNext = () => {
    if (isLastStep) {
      onClose();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    onClose();
  };

  // Calculate overlay position and size for highlighted element
  const getOverlayStyle = (): React.CSSProperties => {
    if (!highlightedElement || step.position === "center") {
      return {};
    }

    const rect = highlightedElement.getBoundingClientRect();
    const padding = 8;

    return {
      position: "fixed",
      top: `${rect.top - padding}px`,
      left: `${rect.left - padding}px`,
      width: `${rect.width + padding * 2}px`,
      height: `${rect.height + padding * 2}px`,
      borderRadius: "1rem",
      pointerEvents: "none",
      zIndex: 9998,
    };
  };

  // Calculate tooltip position
  const getTooltipStyle = (): React.CSSProperties => {
    if (!highlightedElement || step.position === "center") {
      return {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 10000,
      };
    }

    const rect = highlightedElement.getBoundingClientRect();
    const tooltipWidth = 320;
    const tooltipHeight = 200;
    const spacing = 20;

    let top = 0;
    let left = 0;

    switch (step.position) {
      case "top":
        top = rect.top - tooltipHeight - spacing;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case "bottom":
        top = rect.bottom + spacing;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case "left":
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.left - tooltipWidth - spacing;
        break;
      case "right":
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.right + spacing;
        break;
    }

    // Ensure tooltip stays within viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (left < 16) left = 16;
    if (left + tooltipWidth > viewportWidth - 16) {
      left = viewportWidth - tooltipWidth - 16;
    }
    if (top < 16) top = 16;
    if (top + tooltipHeight > viewportHeight - 16) {
      top = viewportHeight - tooltipHeight - 16;
    }

    return {
      position: "fixed",
      top: `${top}px`,
      left: `${left}px`,
      width: `${tooltipWidth}px`,
      zIndex: 10000,
    };
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9997]">
        {/* Dark overlay */}
        <motion.div
          ref={overlayRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={handleSkip}
        />

        {/* Highlighted element overlay */}
        {highlightedElement && step.position !== "center" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            style={getOverlayStyle()}
            className="bg-primary/20 border-2 border-primary shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]"
          />
        )}

        {/* Tooltip */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          style={getTooltipStyle()}
          className="bg-gradient-to-br from-card via-card to-card/90 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-border/50"
        >
          {/* Close button */}
          <button
            onClick={handleSkip}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-foreground" />
          </button>

          {/* Icon */}
          {step.icon && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-4 mx-auto"
            >
              {step.icon}
            </motion.div>
          )}

          {/* Title */}
          <h3 className="text-2xl font-bold text-foreground mb-2 text-center">
            {step.title}
          </h3>

          {/* Description */}
          <p className="text-muted-foreground text-sm mb-4 text-center leading-relaxed">
            {step.description}
          </p>

          {/* Motivational message */}
          {step.motivational && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl p-3 mb-4 border border-primary/20"
            >
              <p className="text-sm text-foreground/90 text-center font-medium">
                {step.motivational}
              </p>
            </motion.div>
          )}

          {/* Progress indicator */}
          <div className="flex items-center justify-center gap-1.5 mb-4">
            {tourSteps.map((_, index) => (
              <div
                key={index}
                className={`h-1.5 rounded-full transition-all ${
                  index === currentStep
                    ? "w-6 bg-primary"
                    : index < currentStep
                    ? "w-1.5 bg-primary/50"
                    : "w-1.5 bg-muted"
                }`}
              />
            ))}
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center gap-3">
            {!isFirstStep && (
              <motion.button
                onClick={handlePrevious}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex-1 py-3 px-4 rounded-xl bg-muted/50 hover:bg-muted text-foreground font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </motion.button>
            )}
            <motion.button
              onClick={handleNext}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`${
                isFirstStep ? "w-full" : "flex-1"
              } py-3 px-4 rounded-xl gradient-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all`}
            >
              {isLastStep ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Get Started!
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </div>

          {/* Step counter */}
          <p className="text-xs text-muted-foreground text-center mt-4">
            Step {currentStep + 1} of {tourSteps.length}
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
