import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useStreak } from "@/hooks/useStreak";
import { Flame } from "lucide-react";

export default function StreakCard() {
  const { currentStreak, hasCheckedInToday, isLoading } = useStreak();
  const navigate = useNavigate();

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
      <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white text-lg font-semibold relative">
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <Flame className="w-5 h-5 absolute -top-1 -right-1 text-orange-300" />
            {currentStreak}
          </>
        )}
      </div>
      <div className="text-left">
        <div className="text-sm font-semibold text-white">
          {currentStreak > 0 ? `${currentStreak} day streak` : "Start your streak"}
        </div>
        <div className="text-xs text-white/80 mt-1">
          {hasCheckedInToday 
            ? "Great job! Come back tomorrow to keep it going" 
            : "Tap to check in and keep your streak going"}
        </div>
      </div>
      <div className="ml-auto text-xs text-white/80">
        {hasCheckedInToday ? "✓ Done" : "Check In →"}
      </div>
    </motion.button>
  );
}
