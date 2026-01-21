import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";

interface TimelineItem {
  id: string;
  title: string;
  date: string;
  description?: string;
}

export default function MemoryLanePage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<TimelineItem[]>([]);

  useEffect(() => {
    const loadTimeline = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [badges, narratives, weights, moods] = await Promise.all([
        supabase
          .from("user_badges")
          .select("id, earned_at, badges(name)")
          .eq("user_id", user.id),
        supabase
          .from("narratives")
          .select("id, narrative_month, narrative_type")
          .eq("user_id", user.id),
        supabase
          .from("weight_logs")
          .select("id, log_date, weight_value, weight_unit")
          .eq("user_id", user.id),
        supabase
          .from("check_ins")
          .select("id, check_in_date, mood")
          .eq("user_id", user.id),
      ]);

      const timeline: TimelineItem[] = [];
      badges.data?.forEach((badge) => {
        timeline.push({
          id: badge.id,
          title: `Badge earned: ${badge.badges?.name || "Badge"}`,
          date: badge.earned_at,
        });
      });
      narratives.data?.forEach((story) => {
        timeline.push({
          id: story.id,
          title: `Story created: ${story.narrative_type}`,
          date: story.narrative_month || new Date().toISOString(),
        });
      });
      weights.data?.forEach((entry) => {
        timeline.push({
          id: entry.id,
          title: `Weight logged: ${entry.weight_value}${entry.weight_unit}`,
          date: entry.log_date,
        });
      });
      moods.data?.forEach((entry) => {
        timeline.push({
          id: entry.id,
          title: `Mood check-in: ${entry.mood}`,
          date: entry.check_in_date,
        });
      });

      timeline.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setItems(timeline);
    };

    loadTimeline();
  }, []);

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-4 flex items-center gap-3"
      >
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-xl font-semibold text-foreground">Memory Lane</h1>
      </motion.header>

      <MobileContent className="space-y-4 px-4">
        {items.length === 0 && (
          <div className="rounded-3xl border border-border/60 bg-card/60 p-6 text-center">
            <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Timeline entries will appear here.</p>
          </div>
        )}

        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border/60 bg-card/60 p-3"
          >
            <p className="text-sm text-foreground">{item.title}</p>
            <p className="text-xs text-muted-foreground">
              {new Date(item.date).toLocaleDateString()}
            </p>
          </motion.div>
        ))}
      </MobileContent>
    </MobileLayout>
  );
}
