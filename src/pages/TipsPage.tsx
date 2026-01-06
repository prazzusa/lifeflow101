import { motion } from "framer-motion";
import { Sparkles, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";

const tips = [
  {
    title: "Small wins matter",
    desc: "Celebrate tiny habit wins — they'll compound over time.",
  },
  {
    title: "Hydration check",
    desc: "Try a glass of water before your next snack to tune into hunger cues.",
  },
  {
    title: "Move a bit",
    desc: "A short 5-minute walk can boost focus and mood.",
  },
  {
    title: "Reflect regularly",
    desc: "Quick reflections help you notice patterns and stay aligned with goals.",
  },
];

export default function TipsPage() {
  const navigate = useNavigate();

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-accent/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">Personalized Tips</h1>
        </div>
        <p className="text-sm text-muted-foreground mt-2">Suggestions tailored to help you stay consistent and feel better every day.</p>
      </motion.header>

      <MobileContent className="space-y-4">
        {tips.map((t) => (
          <motion.button
            key={t.title}
            whileTap={{ scale: 0.995 }}
            onClick={() => navigate('/reflect')}
            className="w-full flex items-start gap-4 p-4 rounded-2xl bg-muted/40 border border-border/30"
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-foreground">{t.title}</p>
              <p className="text-xs text-muted-foreground">{t.desc}</p>
            </div>
            <ChevronRight className="ml-auto w-4 h-4 text-muted-foreground" />
          </motion.button>
        ))}

        <div className="h-24" />
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
