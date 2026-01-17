import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getUserScopedItem } from "@/lib/userStorage";

export default function StreakCard() {
  const [streak, setStreak] = useState<number>(0);
  const navigate = useNavigate();

  useEffect(() => {
    // Read an existing streak value from localStorage if present.
    // In a real app this should come from a backend (Supabase) or derived from activity logs.
    const loadStreak = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const s = Number(getUserScopedItem("goals360_streak", user.id) || "0");
      setStreak(s);
    };
    loadStreak();
  }, []);

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate("/check-in")}
      className="w-full max-w-md mx-auto rounded-2xl p-4 flex items-center gap-4"
      style={{
        background: "linear-gradient(90deg,#6D5DF6,#9B6CFF)",
        boxShadow: "0 12px 40px rgba(109,93,246,0.12)",
      }}
    >
      <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white text-lg font-semibold">
        {streak}
      </div>
      <div className="text-left">
        <div className="text-sm font-semibold text-white">{streak > 0 ? `${streak} day streak` : "Start your streak"}</div>
        <div className="text-xs text-white/80 mt-1">Tap to check in and keep your streak going</div>
      </div>
      <div className="ml-auto text-xs text-white/80">Check In →</div>
    </motion.button>
  );
}
