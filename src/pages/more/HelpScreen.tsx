import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { 
  ChevronLeft, ChevronRight, HelpCircle, MessageCircle, 
  Bug, Lightbulb, BookOpen, Heart, Mail, Send
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ContactSupportScreen } from "./ContactSupportScreen";
import { ReportBugScreen } from "./ReportBugScreen";
import { FeatureRequestScreen } from "./FeatureRequestScreen";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const faqs = [
  {
    question: "How do I add a new habit?",
    answer: "Tap the + button on the Today screen or navigate to More → Add Habit. Choose from suggested habits or create your own custom habit with a title and icon.",
  },
  {
    question: "Can I sync my data across devices?",
    answer: "Yes! When you sign in with your account, all your habits, check-ins, and progress are automatically synced across all your devices.",
  },
  {
    question: "How do streaks work?",
    answer: "Streaks count consecutive days where you've completed at least one habit. Missing a day resets your streak, but don't worry – consistency over time matters more than perfection.",
  },
  {
    question: "Is my data private?",
    answer: "Absolutely. Your data is stored securely and we never sell or share your personal information. You can export or delete your data anytime from Privacy settings.",
  },
  {
    question: "How do I track workouts?",
    answer: "Navigate to the Fitness section from the Today screen. You can log cardio, strength training, and track your weight over time.",
  },
];

type Screen = "main" | "contact" | "bug" | "feature";

const triggerHaptic = async () => {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      // ignore
    }
  }
};

export default function HelpScreen() {
  const navigate = useNavigate();
  const [currentScreen, setCurrentScreen] = useState<Screen>("main");

  const handleCardClick = async (screen: Screen) => {
    await triggerHaptic();
    setCurrentScreen(screen);
  };

  const handleBack = async () => {
    await triggerHaptic();
    setCurrentScreen("main");
  };

  // Sub-screens
  if (currentScreen === "contact") {
    return <ContactSupportScreen onBack={handleBack} />;
  }
  if (currentScreen === "bug") {
    return <ReportBugScreen onBack={handleBack} />;
  }
  if (currentScreen === "feature") {
    return <FeatureRequestScreen onBack={handleBack} />;
  }

  // Main screen
  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-4 flex items-center gap-3"
      >
        <button
          onClick={() => navigate("/more")}
          className="w-10 h-10 rounded-xl bg-[rgba(255,255,255,0.06)] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-xl font-semibold text-foreground">Help & Support</h1>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Welcome message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-gradient-to-r from-[#6D5DF6]/10 to-[#4F8BFF]/10 border border-[#6D5DF6]/20"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center">
              <HelpCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">We're here to help</p>
              <p className="text-xs text-[#B8B3D6]">Find answers or reach out to us anytime</p>
            </div>
          </div>
        </motion.div>

        {/* FAQs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          <div className="flex items-center gap-2 px-1">
            <BookOpen className="w-4 h-4 text-[#8B87A6]" />
            <h3 className="text-sm font-medium text-[#B8B3D6]">Frequently Asked Questions</h3>
          </div>
          
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem 
                  key={index} 
                  value={`item-${index}`}
                  className="border-b border-[rgba(255,255,255,0.08)] last:border-b-0"
                >
                  <AccordionTrigger className="px-4 py-4 text-sm text-left text-foreground hover:no-underline hover:bg-[rgba(255,255,255,0.02)]">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 text-sm text-[#8B87A6]">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </motion.div>

        {/* Get in Touch Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-4"
        >
          <div className="px-1">
            <h3 className="text-lg font-semibold text-foreground mb-1">Get in Touch</h3>
            <p className="text-xs text-[#8B87A6]">We're here to help.</p>
          </div>

          <div className="space-y-3">
            {/* Contact Support Card */}
            <motion.button
              whileTap={{ scale: 0.99 }}
              onClick={() => handleCardClick("contact")}
              className="w-full text-left p-4 rounded-2xl flex items-center gap-4 transition-all group"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.10)",
                minHeight: "90px",
              }}
              onMouseEnter={(e) => {
                if (!Capacitor.isNativePlatform()) {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                }
              }}
              onMouseLeave={(e) => {
                if (!Capacitor.isNativePlatform()) {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)";
                  e.currentTarget.style.boxShadow = "none";
                }
              }}
            >
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: "rgba(96,165,250,0.15)",
                }}
              >
                <MessageCircle className="w-6 h-6" style={{ color: "#60A5FA" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground mb-0.5">Contact Support</p>
                <p className="text-xs text-[#8B87A6]">Get help from our team</p>
              </div>
              <div 
                className="px-4 py-2 rounded-full flex items-center gap-2 flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, rgba(96,165,250,0.2), rgba(96,165,250,0.15))",
                  border: "1px solid rgba(96,165,250,0.3)",
                  boxShadow: "0 0 12px rgba(96,165,250,0.2)",
                }}
              >
                <Send className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span className="text-xs font-medium text-foreground whitespace-nowrap">Send Message</span>
                <ChevronRight className="w-3.5 h-3.5 text-foreground" />
              </div>
            </motion.button>

            {/* Report a Bug Card */}
            <motion.button
              whileTap={{ scale: 0.99 }}
              onClick={() => handleCardClick("bug")}
              className="w-full text-left p-4 rounded-2xl flex items-center gap-4 transition-all group"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.10)",
                minHeight: "90px",
              }}
              onMouseEnter={(e) => {
                if (!Capacitor.isNativePlatform()) {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                }
              }}
              onMouseLeave={(e) => {
                if (!Capacitor.isNativePlatform()) {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)";
                  e.currentTarget.style.boxShadow = "none";
                }
              }}
            >
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: "rgba(251,191,36,0.15)",
                }}
              >
                <Bug className="w-6 h-6" style={{ color: "#FBBF24" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground mb-0.5">Report a Bug</p>
                <p className="text-xs text-[#8B87A6]">Help us improve the app</p>
              </div>
              <div 
                className="px-4 py-2 rounded-full flex items-center gap-2 flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, rgba(251,191,36,0.2), rgba(251,191,36,0.15))",
                  border: "1px solid rgba(251,191,36,0.3)",
                  boxShadow: "0 0 12px rgba(251,191,36,0.2)",
                }}
              >
                <Bug className="w-3.5 h-3.5" style={{ color: "#FBBF24" }} />
                <span className="text-xs font-medium text-foreground">Report Bug</span>
                <ChevronRight className="w-3.5 h-3.5 text-foreground" />
              </div>
            </motion.button>

            {/* Feature Requests Card */}
            <motion.button
              whileTap={{ scale: 0.99 }}
              onClick={() => handleCardClick("feature")}
              className="w-full text-left p-4 rounded-2xl flex items-center gap-4 transition-all group"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.10)",
                minHeight: "90px",
              }}
              onMouseEnter={(e) => {
                if (!Capacitor.isNativePlatform()) {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                }
              }}
              onMouseLeave={(e) => {
                if (!Capacitor.isNativePlatform()) {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)";
                  e.currentTarget.style.boxShadow = "none";
                }
              }}
            >
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: "rgba(167,139,250,0.15)",
                }}
              >
                <Lightbulb className="w-6 h-6" style={{ color: "#A78BFA" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground mb-0.5">Feature Requests</p>
                <p className="text-xs text-[#8B87A6]">Suggest new features</p>
              </div>
              <div 
                className="px-4 py-2 rounded-full flex items-center gap-2 flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, rgba(167,139,250,0.2), rgba(167,139,250,0.15))",
                  border: "1px solid rgba(167,139,250,0.3)",
                  boxShadow: "0 0 12px rgba(167,139,250,0.2)",
                }}
              >
                <Lightbulb className="w-3.5 h-3.5" style={{ color: "#A78BFA" }} />
                <span className="text-xs font-medium text-foreground">Send Feedback</span>
                <ChevronRight className="w-3.5 h-3.5 text-foreground" />
              </div>
            </motion.button>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center py-4"
        >
          <p className="text-xs text-[#8B87A6] flex items-center justify-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-400" /> by the LifeFlow team
          </p>
        </motion.div>

        <div className="h-8" />
      </MobileContent>
    </MobileLayout>
  );
}
