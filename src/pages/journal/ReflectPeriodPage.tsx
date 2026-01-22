import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, PenLine, ArrowLeft, Calendar } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";

interface Reflection {
  id: string;
  content: string;
  mood: string | null;
  reflection_date: string;
  created_at: string;
  tags: string[] | null;
}

const moodOptions = [
  { emoji: "😊", label: "Great" },
  { emoji: "🙂", label: "Good" },
  { emoji: "😐", label: "Okay" },
  { emoji: "😔", label: "Low" },
  { emoji: "😢", label: "Tough" },
];

const periodConfig = {
  daily: {
    title: "Daily Reflection",
    gradient: "from-[#FBBF24] to-[#F97316]",
    getAnchorDate: () => format(new Date(), "yyyy-MM-dd"),
    formatDate: (date: string) => format(new Date(date), "EEEE, MMM d"),
  },
  weekly: {
    title: "Weekly Reflection",
    gradient: "from-[#6D5DF6] to-[#4F8BFF]",
    getAnchorDate: () => format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd"),
    formatDate: (date: string) => {
      const start = new Date(date);
      const end = endOfWeek(start, { weekStartsOn: 1 });
      return `${format(start, "MMM d")} - ${format(end, "MMM d")}`;
    },
  },
  monthly: {
    title: "Monthly Reflection",
    gradient: "from-[#10B981] to-[#34D399]",
    getAnchorDate: () => format(startOfMonth(new Date()), "yyyy-MM-dd"),
    formatDate: (date: string) => format(new Date(date), "MMMM yyyy"),
  },
};

export default function ReflectPeriodPage() {
  const navigate = useNavigate();
  const { period } = useParams<{ period: string }>();
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [newReflection, setNewReflection] = useState({ content: "", mood: "" });
  const [isLoading, setIsLoading] = useState(false);

  const config = periodConfig[period as keyof typeof periodConfig] || periodConfig.daily;

  useEffect(() => {
    fetchReflections();
  }, [period]);

  const fetchReflections = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("reflections")
      .select("*")
      .eq("user_id", user.id)
      .eq("period", period)
      .order("reflection_date", { ascending: false });

    if (data) {
      setReflections(data as Reflection[]);
    }
  };

  const handleCreateReflection = async () => {
    if (!newReflection.content.trim()) {
      toast.error("Please write something");
      return;
    }

    setIsLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setIsLoading(false);
      return;
    }

    const anchorDate = config.getAnchorDate();

    // Check if reflection already exists for this period
    const { data: existing } = await supabase
      .from("reflections")
      .select("id")
      .eq("user_id", user.id)
      .eq("period", period)
      .eq("reflection_date", anchorDate)
      .maybeSingle();

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from("reflections")
        .update({
          content: newReflection.content.trim(),
          mood: newReflection.mood || null,
        })
        .eq("id", existing.id);

      if (error) {
        toast.error("Failed to update reflection");
      } else {
        toast.success("Reflection updated!");
      }
    } else {
      // Create new
      const { error } = await supabase.from("reflections").insert({
        user_id: user.id,
        content: newReflection.content.trim(),
        mood: newReflection.mood || null,
        period: period,
        reflection_date: anchorDate,
      });

      if (error) {
        toast.error("Failed to save reflection");
      } else {
        toast.success("Reflection saved!");
      }
    }

    setNewReflection({ content: "", mood: "" });
    setIsSheetOpen(false);
    fetchReflections();
    setIsLoading(false);
  };

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b ${config.gradient.replace("from-", "from-").replace("to-", "to-")}/20 to-transparent blur-3xl pointer-events-none`} />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/journal/reflect")}
              className="p-2 -ml-2 rounded-full hover:bg-[rgba(255,255,255,0.06)]"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#F97316]" />
              <h1 className={`text-xl font-bold bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent`}>
                {config.title}
              </h1>
            </div>
          </div>
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button size="sm" className={`bg-gradient-to-r ${config.gradient} text-white border-0`}>
                <PenLine className="w-4 h-4 mr-1" />
                Write
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="bg-[#1A1F2E] border-[rgba(255,255,255,0.08)] rounded-t-3xl h-[80vh]">
              <SheetHeader>
                <SheetTitle className="text-foreground">{config.title}</SheetTitle>
              </SheetHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">How are you feeling?</p>
                  <div className="flex gap-2">
                    {moodOptions.map((mood) => (
                      <button
                        key={mood.label}
                        onClick={() => setNewReflection({ ...newReflection, mood: mood.label })}
                        className={`flex-1 py-3 rounded-xl text-center transition-all ${
                          newReflection.mood === mood.label
                            ? "bg-[rgba(255,255,255,0.15)] border-2 border-[rgba(255,255,255,0.3)]"
                            : "bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)]"
                        }`}
                      >
                        <span className="text-2xl">{mood.emoji}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <Textarea
                  placeholder="What's on your mind?"
                  value={newReflection.content}
                  onChange={(e) => setNewReflection({ ...newReflection, content: e.target.value })}
                  className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] min-h-[200px]"
                />
                <Button
                  onClick={handleCreateReflection}
                  disabled={isLoading}
                  className={`w-full bg-gradient-to-r ${config.gradient} text-white border-0`}
                >
                  Save Reflection
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </motion.header>

      <MobileContent className="space-y-4 px-4">
        {reflections.map((reflection, index) => (
          <motion.div
            key={reflection.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]"
          >
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {config.formatDate(reflection.reflection_date)}
              </span>
              {reflection.mood && (
                <span className="ml-auto text-sm bg-[rgba(255,255,255,0.06)] px-2 py-1 rounded-full">
                  {moodOptions.find((m) => m.label === reflection.mood)?.emoji} {reflection.mood}
                </span>
              )}
            </div>
            <p className="text-foreground whitespace-pre-wrap">{reflection.content}</p>
          </motion.div>
        ))}

        {reflections.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No reflections yet</p>
            <p className="text-sm text-muted-foreground mt-1">Tap Write to capture your thoughts</p>
          </motion.div>
        )}

        <div className="h-24" />
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
