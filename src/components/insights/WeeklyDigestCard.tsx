import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Sparkles, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const CACHE_KEY_PREFIX = "weekly-digest-";

function todayKey(userId: string) {
  const d = new Date();
  const wk = `${d.getFullYear()}-W${Math.ceil(d.getDate() / 7)}-${d.getMonth()}`;
  return `${CACHE_KEY_PREFIX}${userId}-${wk}`;
}

export function WeeklyDigestCard() {
  const [loading, setLoading] = useState(true);
  const [digest, setDigest] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [userId, setUserId] = useState<string | null>(null);

  const load = async (force = false) => {
    setLoading(true);
    setError("");
    try {
      const { data: session } = await supabase.auth.getSession();
      const uid = session.session?.user.id;
      if (!uid) {
        setError("Sign in to see your digest.");
        setLoading(false);
        return;
      }
      setUserId(uid);

      if (!force) {
        const cached = localStorage.getItem(todayKey(uid));
        if (cached) {
          setDigest(cached);
          setLoading(false);
          return;
        }
      }

      const { data, error } = await supabase.functions.invoke("insights-ai", {
        body: { mode: "digest" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setDigest(data.digest || "");
      localStorage.setItem(todayKey(uid), data.digest || "");
    } catch (e: any) {
      const msg = e?.message || "Couldn't generate digest.";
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
      className="rounded-2xl p-4 bg-gradient-to-br from-teal-500/10 via-emerald-600/5 to-transparent border border-teal-500/20 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-teal-300" />
          <h3 className="text-sm font-semibold text-white">Weekly AI Digest</h3>
        </div>
        <button
          onClick={() => userId && load(true)}
          disabled={loading}
          className="p-1.5 rounded-full hover:bg-white/5 transition-colors disabled:opacity-40"
          aria-label="Refresh digest"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-white/60 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          <div className="h-3 bg-white/5 rounded animate-pulse w-3/4" />
          <div className="h-3 bg-white/5 rounded animate-pulse w-full" />
          <div className="h-3 bg-white/5 rounded animate-pulse w-2/3" />
        </div>
      ) : error ? (
        <p className="text-xs text-white/50">{error}</p>
      ) : digest ? (
        <div className="prose prose-invert prose-sm max-w-none text-white/80 text-xs leading-relaxed [&_h1]:text-sm [&_h2]:text-sm [&_h3]:text-sm [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white [&_strong]:text-white [&_ul]:my-1 [&_li]:my-0.5">
          <ReactMarkdown>{digest}</ReactMarkdown>
        </div>
      ) : (
        <p className="text-xs text-white/50">Log a few reflections to unlock your digest.</p>
      )}
    </motion.div>
  );
}
