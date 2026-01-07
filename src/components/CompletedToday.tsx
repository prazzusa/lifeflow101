import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { useState } from "react";

interface CompletedTodayProps {
  items: { id: string; title: string; icon: string; time?: string; streak?: number }[];
}

export function CompletedToday({ items }: CompletedTodayProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (items.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7 }}
      className="rounded-[var(--card-radius)] overflow-hidden"
      style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.03))', boxShadow: 'var(--surface-shadow)', border: '1px solid var(--surface-border)' }}
    >
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4"
        whileTap={{ scale: 0.99 }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[rgba(255,255,255,0.08)] flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <span className="text-base font-semibold text-[var(--text-primary)]">Completed Today</span>
          <span className="text-sm text-[var(--text-secondary)]">✓ {items.length}</span>
        </div>
        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.22 }}>
          <ChevronDown className="w-5 h-5 text-[var(--text-muted)]" />
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden px-4 pb-4 space-y-2">
            {items.map((item, index) => (
              <motion.div key={item.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(255,255,255,0.02)]">
                <div className="w-8 h-8 rounded-full bg-[rgba(255,255,255,0.03)] flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-[var(--text-primary)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
                  {item.streak ? <p className="text-xs text-[var(--text-muted)]">+{item.streak} streak</p> : null}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
