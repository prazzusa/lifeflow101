import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Brain, RefreshCw, TrendingUp, Eye, Minus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Insight = {
  title: string;
  detail: string;
  sentiment: "positive" | "neutral" | "watch";
};

const CACHE_KEY_PREFIX = "mood-correlations-";

function dayKey(userId: string) {
  const d = new Date().toISOString().slice(0, 10);
  return `${CACHE_KEY_PREFIX}${userId}-${d}`;
}

const sentimentStyles = {
  positive: { icon: TrendingUp, color: "text-emerald-300", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  neutral: { icon: Minus, color: "text-sky-300", bg: "bg-sky-500/10", border: "border-sky-500/20" },
  watch: { icon: Eye, color: "text-amber-300", bg: "bg-amber-500/10", border: "border-amber-500/20" },
};

export function MoodCorrelationsCard() {
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  const load = async (force = false) => {
    setLoading(true);
    setError("");
    try {
      const { data: session } = await supabase.auth.getSession();
      const uid = session.session?.user.id;
      if (!uid) {
        setError("Sign in to see correlations.");
        setLoading(false);
        return;
      }
      setUserId(uid);

      if (!force) {
        const cached = localStorage.getItem(dayKey(uid));
        if (cached) {
          try {
            setInsights(JSON.parse(cached));
            setLoading(false);
            return;
          } catch (_) {}
        }
      }

      const { data, error } = await supabase.functions.invoke("insights-ai", {
        body: { mode: "correlations" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const list: Insight[] = data.insights || [];
      setInsights(list);
      localStorage.setItem(dayKey(uid), JSON.stringify(list));
    } catch (e: any) {
      const msg = e?.message || "Couldn't load correlations.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(false);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-4 bg-gradient-to-br from-amber-500/10 via-yellow-600/5 to-transparent border border-amber-500/20 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-amber-300" />
          <h3 className="text-sm font-semibold text-white">Mood Correlations</h3>
        </div>
        <button
          onClick={() => userId && load(true)}
          disabled={loading}
          className="p-1.5 rounded-full hover:bg-white/5 transition-colors disabled:opacity-40"
          aria-label="Refresh correlations"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-white/60 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <p className="text-xs text-white/50">{error}</p>
      ) : insights.length === 0 ? (
        <p className="text-xs text-white/50">Log moods and habits for a few days to spot patterns.</p>
      ) : (
        <div className="space-y-2">
          {insights.map((ins, i) => {
            const s = sentimentStyles[ins.sentiment] ?? sentimentStyles.neutral;
            const Icon = s.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`rounded-xl p-3 border ${s.border} ${s.bg}`}
              >
                <div className="flex items-start gap-2">
                  <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${s.color}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">{ins.title}</p>
                    <p className="text-[11px] text-white/65 mt-0.5 leading-snug">{ins.detail}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
