import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";

interface NarrativeItem {
  id: string;
  narrative_month: string | null;
  content: string;
  narrative_type: string;
}

export default function StoriesPage() {
  const navigate = useNavigate();
  const [stories, setStories] = useState<NarrativeItem[]>([]);

  useEffect(() => {
    const loadStories = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("narratives")
        .select("id, narrative_month, content, narrative_type")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) {
        setStories(data);
      }
    };
    loadStories();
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
        <h1 className="text-xl font-semibold text-foreground">Stories</h1>
      </motion.header>

      <MobileContent className="space-y-4 px-4">
        {stories.length === 0 && (
          <div className="rounded-3xl border border-border/60 bg-card/60 p-6 text-center">
            <BookOpen className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              Your monthly stories will appear here after the first recap is generated.
            </p>
          </div>
        )}

        {stories.map((story) => (
          <motion.div
            key={story.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-border/60 bg-card/60 p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">
                {story.narrative_type}
              </p>
              {story.narrative_month && (
                <p className="text-xs text-muted-foreground">
                  {new Date(story.narrative_month).toLocaleDateString(undefined, {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              )}
            </div>
            <p className="text-sm text-foreground whitespace-pre-line">{story.content}</p>
          </motion.div>
        ))}
      </MobileContent>
    </MobileLayout>
  );
}
