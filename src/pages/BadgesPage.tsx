import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";

interface BadgeItem {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  earned_at: string;
}

export default function BadgesPage() {
  const navigate = useNavigate();
  const [badges, setBadges] = useState<BadgeItem[]>([]);

  useEffect(() => {
    const loadBadges = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("user_badges")
        .select("id, earned_at, badges(name, description, icon)")
        .eq("user_id", user.id)
        .order("earned_at", { ascending: false });

      if (data) {
        setBadges(
          data.map((row) => ({
            id: row.id,
            name: row.badges?.name || "Badge",
            description: row.badges?.description || null,
            icon: row.badges?.icon || "🏅",
            earned_at: row.earned_at,
          }))
        );
      }
    };
    loadBadges();
  }, []);

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-4 flex items-center gap-3"
      >
        <button
          onClick={() => navigate("/more")}
          className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-xl font-semibold text-foreground">Badges</h1>
      </motion.header>

      <MobileContent className="space-y-4 px-4">
        {badges.length === 0 && (
          <div className="rounded-3xl border border-border/60 bg-card/60 p-6 text-center">
            <Award className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Complete habits to earn your first badge.</p>
          </div>
        )}

        {badges.map((badge) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-border/60 bg-card/60 p-4 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 flex items-center justify-center text-xl">
              {badge.icon || "🏅"}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{badge.name}</p>
              {badge.description && (
                <p className="text-xs text-muted-foreground">{badge.description}</p>
              )}
            </div>
          </motion.div>
        ))}
      </MobileContent>
    </MobileLayout>
  );
}
