import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useStreak } from "@/hooks/useStreak";

export default function StreakCard() {
  const navigate = useNavigate();
  const { streak, isLoading } = useStreak();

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
        {isLoading ? "..." : streak}
      </div>
      <div className="text-left">
        <div className="text-sm font-semibold text-white">
          {streak > 0 ? `${streak} day streak` : "Start your streak"}
        </div>
        <div className="text-xs text-white/80 mt-1">Tap to check in and keep your streak going</div>
      </div>
      <div className="ml-auto text-xs text-white/80">Check In →</div>
    </motion.button>
  );
}
