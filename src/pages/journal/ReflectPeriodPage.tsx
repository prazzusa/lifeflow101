import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, PenLine, ArrowLeft, Calendar, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import { WeeklyGoalsSummary } from "@/components/journal/WeeklyGoalsSummary";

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

const reflectionPrompts = {
  daily: [
    "What's one small win from today that you're proud of?",
    "How did you show up for yourself today?",
    "What challenged you today, and how did you handle it?",
    "What moment brought you peace or joy today?",
    "What's one thing you'd do differently tomorrow?",
    "Who or what are you grateful for today?",
    "How did your energy feel throughout the day?",
    "What did you learn about yourself today?",
  ],
  weekly: [
    "What progress did you make toward your goals this week?",
    "What was the highlight of your week?",
    "What patterns did you notice in your habits this week?",
    "How did you take care of your wellbeing this week?",
    "What relationships did you nurture this week?",
    "What would you like to focus on more next week?",
    "What drained your energy this week? What restored it?",
    "What are you most looking forward to next week?",
  ],
  monthly: [
    "What was your biggest accomplishment this month?",
    "How have you grown compared to last month?",
    "What goals did you achieve? Which need more attention?",
    "What new habits have you built or broken?",
    "What experiences shaped you the most this month?",
    "How has your mindset shifted over the past month?",
    "What are you ready to let go of as you move forward?",
    "What intentions will you set for the coming month?",
  ],
};

const periodConfig = {
  daily: {
    title: "Daily Reflection",
    gradient: "from-[#FBBF24] to-[#F97316]",
    accentColor: "#F97316",
    getAnchorDate: () => format(new Date(), "yyyy-MM-dd"),
    formatDate: (date: string) => format(new Date(date), "EEEE, MMM d"),
  },
  weekly: {
    title: "Weekly Reflection",
    gradient: "from-[#6D5DF6] to-[#4F8BFF]",
    accentColor: "#6D5DF6",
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
    accentColor: "#10B981",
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
  const [promptIndex, setPromptIndex] = useState(0);

  const config = periodConfig[period as keyof typeof periodConfig] || periodConfig.daily;
  const prompts = reflectionPrompts[period as keyof typeof reflectionPrompts] || reflectionPrompts.daily;
  const currentPrompt = prompts[promptIndex];

  const nextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % prompts.length);
  };

  const prevPrompt = () => {
    setPromptIndex((prev) => (prev - 1 + prompts.length) % prompts.length);
  };

  const usePrompt = () => {
    setNewReflection((prev) => ({
      ...prev,
      content: prev.content ? `${prev.content}\n\n${currentPrompt}\n` : `${currentPrompt}\n`,
    }));
  };

  useEffect(() => {
    fetchReflections();
  }, [period]);

  const getUserOrToast = async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error("Error getting session", error);
      toast.error("Could not verify session. Please sign in again.");
      return null;
    }
    const user = data.session?.user;
    if (!user) {
      toast.error("Session expired. Please sign in again.");
      return null;
    }
    return user;
  };

  const fetchReflections = async () => {
    const user = await getUserOrToast();
    if (!user) return;

    const { data, error } = await supabase
      .from("reflections")
      .select("*")
      .eq("user_id", user.id)
      .eq("period", period)
      .order("reflection_date", { ascending: false });

    if (error) {
      console.error("Failed to fetch reflections", error);
      toast.error("Unable to load reflections right now.");
      return;
    }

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
    const user = await getUserOrToast();
    if (!user) {
      setIsLoading(false);
      return;
    }

    const anchorDate = config.getAnchorDate();

    // Check if reflection already exists for this period
    const { data: existing, error: existingError } = await supabase
      .from("reflections")
      .select("id")
      .eq("user_id", user.id)
      .eq("period", period)
      .eq("reflection_date", anchorDate)
      .maybeSingle();

    if (existingError) {
      console.error("Failed to check existing reflection", existingError);
      toast.error(existingError.message || "Could not save reflection");
      setIsLoading(false);
      return;
    }

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from("reflections")
        .update({
          content: newReflection.content.trim(),
          mood: newReflection.mood || null,
        })
        .eq("id", existing.id)
        .eq("user_id", user.id);

      if (error) {
        console.error("Failed to update reflection", error);
        toast.error(error.message || "Failed to update reflection");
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
        console.error("Failed to save reflection", error);
        toast.error(error.message || "Failed to save reflection");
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
                {/* Reflection Prompt */}
                <div className="bg-[rgba(255,255,255,0.04)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4" style={{ color: config.accentColor }} />
                    <span className="text-xs font-medium text-muted-foreground">Reflection Prompt</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {promptIndex + 1}/{prompts.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={prevPrompt}
                      className="p-1.5 rounded-full hover:bg-[rgba(255,255,255,0.08)] transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                    </button>
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={promptIndex}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.15 }}
                        className="flex-1 text-sm text-foreground text-center italic"
                      >
                        "{currentPrompt}"
                      </motion.p>
                    </AnimatePresence>
                    <button
                      onClick={nextPrompt}
                      className="p-1.5 rounded-full hover:bg-[rgba(255,255,255,0.08)] transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                  <button
                    onClick={usePrompt}
                    className="mt-3 w-full text-xs py-2 rounded-lg transition-colors"
                    style={{ backgroundColor: `${config.accentColor}20`, color: config.accentColor }}
                  >
                    Use this prompt
                  </button>
                </div>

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
                  className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] min-h-[150px]"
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
        {period === "weekly" && <WeeklyGoalsSummary />}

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
