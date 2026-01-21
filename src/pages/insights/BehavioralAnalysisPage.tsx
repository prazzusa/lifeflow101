import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Brain } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";

interface AnalysisItem {
  habit: string;
  insight: string;
}

export default function BehavioralAnalysisPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<AnalysisItem[]>([]);

  useEffect(() => {
    const loadAnalysis = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase.functions.invoke("analyze-failure-patterns", {
        body: { user_id: user.id },
      });

      if (data?.insights) {
        setItems(data.insights);
      }
    };

    loadAnalysis();
  }, []);

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-4 flex items-center gap-3"
      >
        <button
          onClick={() => navigate("/insights")}
          className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-xl font-semibold text-foreground">Behavioural Analysis</h1>
      </motion.header>

      <MobileContent className="space-y-4 px-4">
        {items.length === 0 && (
          <div className="rounded-3xl border border-border/60 bg-card/60 p-6 text-center">
            <Brain className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              We need a few days of habit data before showing insights.
            </p>
          </div>
        )}

        {items.map((item, index) => (
          <motion.div
            key={`${item.habit}-${index}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-border/60 bg-card/60 p-4"
          >
            <p className="text-sm font-semibold text-foreground">{item.habit}</p>
            <p className="text-xs text-muted-foreground mt-1">{item.insight}</p>
          </motion.div>
        ))}
      </MobileContent>
    </MobileLayout>
  );
}
