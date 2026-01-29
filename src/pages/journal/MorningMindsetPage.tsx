import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sunrise, ArrowLeft, Sparkles, Send, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface MorningPrompt {
  id: string;
  icon: string;
  prompt: string;
  category: string;
}

const morningPrompts: MorningPrompt[] = [
  {
    id: "intention",
    icon: "🎯",
    prompt: "What's your main intention for today?",
    category: "focus",
  },
  {
    id: "grateful",
    icon: "🙏",
    prompt: "Name 3 things you're grateful for this morning",
    category: "gratitude",
  },
  {
    id: "energy",
    icon: "⚡",
    prompt: "How's your energy level? What will boost it today?",
    category: "energy",
  },
  {
    id: "challenge",
    icon: "💪",
    prompt: "What's one challenge you'll embrace today?",
    category: "growth",
  },
  {
    id: "affirmation",
    icon: "✨",
    prompt: "Write a positive affirmation for yourself",
    category: "mindset",
  },
];

const moodOptions = [
  { emoji: "😊", label: "Energized" },
  { emoji: "😌", label: "Calm" },
  { emoji: "🤔", label: "Reflective" },
  { emoji: "😴", label: "Tired" },
  { emoji: "💪", label: "Motivated" },
];

export default function MorningMindsetPage() {
  const navigate = useNavigate();
  const [selectedPrompt, setSelectedPrompt] = useState<MorningPrompt>(morningPrompts[0]);
  const [content, setContent] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [todayEntry, setTodayEntry] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTodayEntry();
  }, []);

  const fetchTodayEntry = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      setIsLoading(false);
      return;
    }

    const today = format(new Date(), "yyyy-MM-dd");
    const { data } = await supabase
      .from("reflections")
      .select("*")
      .eq("user_id", session.user.id)
      .eq("period", "morning")
      .eq("reflection_date", today)
      .maybeSingle();

    if (data) {
      setTodayEntry(data);
      setContent(data.content || "");
      setSelectedMood(data.mood);
    }
    setIsLoading(false);
  };

  const handleSave = async () => {
    if (!content.trim()) {
      toast.error("Please write something before saving");
      return;
    }

    setIsSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.user) {
      toast.error("Please sign in to save your mindset entry");
      setIsSaving(false);
      return;
    }

    const today = format(new Date(), "yyyy-MM-dd");
    const entryData = {
      user_id: session.user.id,
      content: content.trim(),
      mood: selectedMood,
      period: "morning",
      reflection_date: today,
      tags: [selectedPrompt.category],
    };

    try {
      if (todayEntry) {
        // Update existing entry
        const { error } = await supabase
          .from("reflections")
          .update(entryData)
          .eq("id", todayEntry.id);

        if (error) throw error;
        toast.success("Morning mindset updated!");
      } else {
        // Create new entry
        const { error } = await supabase
          .from("reflections")
          .insert(entryData);

        if (error) throw error;
        toast.success("Morning mindset saved!");
      }

      await fetchTodayEntry();
    } catch (error: any) {
      console.error("Error saving morning mindset:", error);
      toast.error("Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-amber-500/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/journal")}
            className="p-2 -ml-2 rounded-full hover:bg-[rgba(255,255,255,0.06)]"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex items-center gap-2">
            <Sunrise className="w-5 h-5 text-amber-500" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-500 to-orange-400 bg-clip-text text-transparent">
              Morning Mindset
            </h1>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-1 ml-10">
          {format(new Date(), "EEEE, MMMM d")}
        </p>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Today's Status */}
        {todayEntry && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-2"
          >
            <Check className="w-4 h-4 text-green-500" />
            <span className="text-sm text-green-400">You've set your mindset for today</span>
          </motion.div>
        )}

        {/* Mood Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-sm font-medium text-muted-foreground mb-3">How are you feeling this morning?</h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {moodOptions.map((mood) => (
              <button
                key={mood.label}
                onClick={() => setSelectedMood(mood.label)}
                className={`flex flex-col items-center gap-1 px-4 py-3 rounded-2xl transition-all ${
                  selectedMood === mood.label
                    ? "bg-amber-500/20 border-amber-500/50 border"
                    : "bg-[rgba(255,255,255,0.06)] border border-transparent"
                }`}
              >
                <span className="text-2xl">{mood.emoji}</span>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{mood.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Prompt Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-medium text-muted-foreground">Morning Prompts</h3>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {morningPrompts.map((prompt) => (
              <button
                key={prompt.id}
                onClick={() => setSelectedPrompt(prompt)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all whitespace-nowrap ${
                  selectedPrompt.id === prompt.id
                    ? "bg-amber-500/20 border-amber-500/50 border"
                    : "bg-[rgba(255,255,255,0.06)] border border-transparent"
                }`}
              >
                <span>{prompt.icon}</span>
                <span className="text-sm">{prompt.category}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Writing Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          <div className="bg-[rgba(255,255,255,0.06)] rounded-2xl p-4 border border-[rgba(255,255,255,0.08)]">
            <p className="text-base font-medium text-foreground mb-3">
              {selectedPrompt.icon} {selectedPrompt.prompt}
            </p>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing your thoughts..."
              className="min-h-[150px] bg-transparent border-none resize-none focus-visible:ring-0 text-foreground placeholder:text-muted-foreground/50 p-0"
            />
          </div>
        </motion.div>

        {/* Save Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            onClick={handleSave}
            disabled={isSaving || !content.trim()}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold py-6 rounded-2xl"
          >
            {isSaving ? (
              "Saving..."
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                {todayEntry ? "Update Mindset" : "Set My Mindset"}
              </>
            )}
          </Button>
        </motion.div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-[rgba(255,255,255,0.04)] rounded-xl p-4 border border-[rgba(255,255,255,0.06)]"
        >
          <h4 className="text-sm font-medium text-amber-400 mb-2">💡 Morning Tip</h4>
          <p className="text-xs text-muted-foreground">
            Starting your day with intention sets the tone for everything that follows. 
            Take 5 minutes each morning to reflect and you'll notice improved focus and positivity.
          </p>
        </motion.div>

        <div className="h-24" />
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
