import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { format, subMonths } from "date-fns";

interface MemoryEntry {
  type: "reflection" | "check_in";
  content: string;
  mood: string | null;
  date: string;
}

const moodEmojis: Record<string, string> = {
  great: "😊",
  good: "🙂",
  okay: "😐",
  tired: "😔",
  drained: "😢",
  Great: "😊",
  Good: "🙂",
  Okay: "😐",
  Low: "😔",
  Tough: "😢",
};

const STORAGE_KEY_PREFIX = "goals360_memory_lane_dismissed_";

export function MemoryLaneCard() {
  const navigate = useNavigate();
  const [entry, setEntry] = useState<MemoryEntry | null>(null);
  const [visible, setVisible] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || cancelled) return;
      setUserId(user.id);

      const today = format(new Date(), "yyyy-MM-dd");
      const dismissedKey = `${STORAGE_KEY_PREFIX}${user.id}_${today}`;
      if (localStorage.getItem(dismissedKey) === "true") {
        setVisible(false);
        return;
      }

      const oneMonthAgo = format(subMonths(new Date(), 1), "yyyy-MM-dd");

      // Try a reflection first, then a check-in
      const [reflectionRes, checkInRes] = await Promise.all([
        supabase
          .from("reflections")
          .select("content, mood, reflection_date")
          .eq("user_id", user.id)
          .eq("reflection_date", oneMonthAgo)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("check_ins")
          .select("reflection, mood, check_in_date")
          .eq("user_id", user.id)
          .eq("check_in_date", oneMonthAgo)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      if (cancelled) return;

      if (reflectionRes.data?.content) {
        setEntry({
          type: "reflection",
          content: reflectionRes.data.content,
          mood: reflectionRes.data.mood,
          date: reflectionRes.data.reflection_date,
        });
      } else if (checkInRes.data?.reflection || checkInRes.data?.mood) {
        setEntry({
          type: "check_in",
          content: checkInRes.data.reflection || `You felt ${checkInRes.data.mood} today.`,
          mood: checkInRes.data.mood,
          date: checkInRes.data.check_in_date,
        });
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    if (userId) {
      const today = format(new Date(), "yyyy-MM-dd");
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${userId}_${today}`, "true");
    }
  };

  if (!entry || !visible) return null;

  const truncated = entry.content.length > 140
    ? entry.content.substring(0, 140).trim() + "…"
    : entry.content;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0E1B2A]/80 to-[#0B1320]/80 backdrop-blur-xl p-4"
      >
        <div className="absolute -top-12 -right-10 w-32 h-32 rounded-full blur-3xl opacity-30 bg-[#10B981]" />

        <div className="relative z-10">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#10B981]/20 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-[#34D399]" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">A month ago today</p>
                <p className="text-[10px] text-white/50">{format(new Date(entry.date), "MMM d, yyyy")}</p>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              aria-label="Dismiss"
              className="text-white/40 hover:text-white/70 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => navigate("/more/memory-lane")}
            className="w-full text-left"
          >
            <p className="text-sm text-white/85 leading-relaxed">
              {entry.mood && (
                <span className="mr-1.5">{moodEmojis[entry.mood] || ""}</span>
              )}
              {truncated}
            </p>
            <p className="text-[10px] text-[#34D399] mt-2 font-medium">
              See more memories →
            </p>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
