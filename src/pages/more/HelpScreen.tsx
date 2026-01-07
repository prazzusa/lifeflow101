import { motion } from "framer-motion";
import { 
  ChevronLeft, ChevronRight, HelpCircle, MessageCircle, 
  Bug, Lightbulb, BookOpen, Heart
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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

const supportOptions = [
  {
    icon: MessageCircle,
    label: "Contact Support",
    description: "Get help from our team",
  },
  {
    icon: Bug,
    label: "Report a Bug",
    description: "Help us improve the app",
  },
  {
    icon: Lightbulb,
    label: "Feature Requests",
    description: "Suggest new features",
  },
];

export default function HelpScreen() {
  const navigate = useNavigate();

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

        {/* Support options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Get in Touch</h3>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            {supportOptions.map((option, index) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.label}
                  className={`w-full flex items-center gap-4 p-4 hover:bg-[rgba(255,255,255,0.02)] transition-colors ${
                    index < supportOptions.length - 1 ? "border-b border-[rgba(255,255,255,0.08)]" : ""
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[rgba(109,93,246,0.2)] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#6D5DF6]" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground">{option.label}</p>
                    <p className="text-xs text-[#8B87A6]">{option.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8B87A6]" />
                </button>
              );
            })}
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
