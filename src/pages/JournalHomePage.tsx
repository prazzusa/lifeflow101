import { motion } from "framer-motion";
import { Target, BookOpen, Sparkles, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";

const journalOptions = [
  {
    id: "goals",
    icon: Target,
    title: "Set Goals",
    description: "Plan what you'll achieve",
    path: "/journal/goals",
    gradient: "from-[#6D5DF6] to-[#4F8BFF]",
  },
  {
    id: "reflect",
    icon: BookOpen,
    title: "Reflect",
    description: "Capture progress & feelings",
    path: "/journal/reflect",
    gradient: "from-[#F97316] to-[#FBBF24]",
  },
];

export default function JournalHomePage() {
  const navigate = useNavigate();

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-[#6D5DF6]/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#6D5DF6]" />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] bg-clip-text text-transparent">
            Journal
          </h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Track your journey and growth
        </p>
      </motion.header>

      <MobileContent className="space-y-4 px-4">
        {journalOptions.map((option, index) => {
          const Icon = option.icon;
          return (
            <motion.button
              key={option.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.1 }}
              onClick={() => navigate(option.path)}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-[rgba(255,255,255,0.06)] rounded-3xl p-6 border border-[rgba(255,255,255,0.08)] text-left"
            >
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${option.gradient} flex items-center justify-center`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-foreground">{option.title}</h3>
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </motion.button>
          );
        })}

        <div className="h-24" />
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
