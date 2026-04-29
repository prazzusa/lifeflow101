import { useRef, useState, ReactNode, TouchEvent } from "react";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";

interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: ReactNode;
  threshold?: number;
}

/**
 * Lightweight pull-to-refresh wrapper. Activates only when the inner
 * scroll container is at the top. Calm tones, no aggressive motion.
 */
export function PullToRefresh({ onRefresh, children, threshold = 70 }: PullToRefreshProps) {
  const startY = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const handleTouchStart = (e: TouchEvent) => {
    if (window.scrollY > 0) return;
    startY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (startY.current === null || refreshing) return;
    const delta = e.touches[0].clientY - startY.current;
    if (delta > 0 && window.scrollY === 0) {
      // Dampen the pull
      setPull(Math.min(delta * 0.5, threshold * 1.5));
    }
  };

  const handleTouchEnd = async () => {
    if (startY.current === null) return;
    startY.current = null;

    if (pull >= threshold && !refreshing) {
      setRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPull(0);
      }
    } else {
      setPull(0);
    }
  };

  const progress = Math.min(pull / threshold, 1);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative"
    >
      <motion.div
        animate={{
          height: refreshing ? 48 : pull,
          opacity: refreshing ? 1 : progress,
        }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-center overflow-hidden"
        style={{ height: refreshing ? 48 : pull }}
      >
        <RefreshCw
          className={`w-4 h-4 text-[#34D399] ${refreshing ? "animate-spin" : ""}`}
          style={{ transform: refreshing ? undefined : `rotate(${progress * 360}deg)` }}
        />
      </motion.div>
      <motion.div
        animate={{ y: refreshing ? 0 : 0 }}
        transition={{ duration: 0.18 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
