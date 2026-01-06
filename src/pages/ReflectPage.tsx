import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Mic, Check, Sparkles, Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileHeader, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";

type Timeframe = "daily" | "weekly" | "monthly";

type Reflection = {
  id: string;
  date: string;
  timeframe: Timeframe;
  text?: string;
  transcription?: string;
  mood?: string | null;
};

const subtitles = [
  "Your thoughts matter",
  "Pause and check in with yourself",
  "Small reflections lead to big clarity",
];

const promptChipsByTimeframe: Record<Timeframe, string[]> = {
  daily: ["What went well?", "How did that make you feel?", "One small win today"],
  weekly: ["What stood out this week?", "Any patterns you noticed?", "Which habit helped most?"],
  monthly: ["What patterns did you notice this month?", "What improved?", "Where to focus next month?"],
};

function getInsights(timeframe: Timeframe) {
  switch (timeframe) {
    case "daily":
      return [
        "You completed 2 of your habits today",
        "Most energy spent on: Fitness",
        "You logged one reflection yesterday",
      ];
    case "weekly":
      return [
        "You completed 4 out of 7 habits last week",
        "Workout consistency improved +18%",
        "Most skipped habit: Evening walk",
      ];
    case "monthly":
      return [
        "Meditation was your most consistent habit (22 days)",
        "Screen time reduced by 12%",
        "Energy levels were higher on weekends",
      ];
  }
}

export default function ReflectPage() {
  const navigate = useNavigate();
  const [subtitle, setSubtitle] = useState(subtitles[0]);
  const [timeframe, setTimeframe] = useState<Timeframe>("daily");
  const [insights, setInsights] = useState<string[]>(getInsights("daily"));

  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [transcription, setTranscription] = useState("");
  const [textValue, setTextValue] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [showSavedIndicator, setShowSavedIndicator] = useState(false);
  const [showPastModal, setShowPastModal] = useState(false);

  const recordingIntervalRef = useRef<number | null>(null);

  // Choose subtitle per visit (rotate on each visit)
  useEffect(() => {
    const idx = Number(localStorage.getItem("lifeflow_reflect_subtitle_index") || "0");
    const next = (idx + 1) % subtitles.length;
    setSubtitle(subtitles[next]);
    localStorage.setItem("lifeflow_reflect_subtitle_index", String(next));
  }, []);

  useEffect(() => {
    setInsights(getInsights(timeframe));
  }, [timeframe]);

  const hints: Record<Timeframe, string> = {
    daily: "You kept up your hydration goal! 💧 How did that make you feel?",
    weekly: "Workout consistency improved +18% — what helped you maintain momentum this week?",
    monthly: "Meditation was your most consistent habit this month — what did you learn?",
  };

  const startRecording = () => {
    if (isRecording) return;
    setIsRecording(true);
    setRecordingTime(0);
    recordingIntervalRef.current = window.setInterval(() => {
      setRecordingTime((t) => t + 1);
    }, 1000);
  };

  const stopRecording = () => {
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
    setIsRecording(false);
    // Mock transcription
    const mock = {
      daily: "I felt focused and grateful today. I took a mindful walk.",
      weekly: "This week I noticed consistent progress in my workouts and better sleep.",
      monthly: "This month I reduced screen time and felt more present on weekends.",
    }[timeframe];
    setTranscription(mock);
    setTextValue((t) => (t ? t + "\n\n" + mock : mock));
  };

  // Auto-save text with debounce
  useEffect(() => {
    const id = setTimeout(() => {
      if (textValue.trim().length > 0) {
        setSavedAt(Date.now());
        setShowSavedIndicator(true);
        setTimeout(() => setShowSavedIndicator(false), 1400);
        // Save partial
        const reflections: Reflection[] = JSON.parse(localStorage.getItem("lifeflow_reflections") || "[]");
        const draft: Reflection = { id: "draft-" + timeframe, date: new Date().toISOString(), timeframe, text: textValue };
        // update or push
        const existingIdx = reflections.findIndex(r => r.id === draft.id);
        if (existingIdx >= 0) reflections[existingIdx] = draft;
        else reflections.push(draft);
        localStorage.setItem("lifeflow_reflections", JSON.stringify(reflections));
      }
    }, 800);

    return () => clearTimeout(id);
  }, [textValue, timeframe]);

  const saveReflection = () => {
    const reflections: Reflection[] = JSON.parse(localStorage.getItem("lifeflow_reflections") || "[]");
    const item: Reflection = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      timeframe,
      text: textValue,
      transcription: transcription || undefined,
    };
    reflections.push(item);
    localStorage.setItem("lifeflow_reflections", JSON.stringify(reflections));
    // success micro-interaction
    setSavedAt(Date.now());
    setShowSavedIndicator(true);
    setTimeout(() => setShowSavedIndicator(false), 1400);
    // clear draft
    setTextValue("");
    // Redirect home after a short success moment
    setTimeout(() => navigate("/"), 700);
  };

  const placeholderFor = (tf: Timeframe) => {
    switch (tf) {
      case "daily": return "How did today feel?";
      case "weekly": return "What stood out this week?";
      case "monthly": return "What patterns did you notice this month?";
    }
  };

  const insertPrompt = (prompt: string) => {
    setTextValue((t) => (t ? t + "\n" + prompt : prompt));
  };

  const loadPastReflections = () => {
    return JSON.parse(localStorage.getItem("lifeflow_reflections") || "[]") as Reflection[];
  };

  return (
    <MobileLayout className="bg-[linear-gradient(180deg,#1B1430,#0E0B16)]">
      <MobileHeader
        title="Reflect"
        subtitle={subtitle}
        rightAction={(
          <button
            onClick={() => {
              // quick new reflection focus: open pods
              // Scroll to input (simple approach)
              const el = document.querySelector('#reflect-input');
              if (el) (el as HTMLElement).focus();
            }}
            className="px-3 py-2 rounded-full bg-gradient-to-r from-accent to-primary text-white shadow-md"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}
      />

      <MobileContent className="space-y-6 pb-32">
        {/* Header rewrite to match visual */}
        <div className="text-center">
          <h1 className="text-3xl font-semibold text-foreground">Take a Moment to Reflect</h1>
          <p className="text-sm text-muted-foreground mt-2">Your thoughts matter. Take 1-2 minutes to share how you're feeling today.</p>

          {/* Timeframe selector directly under header with distinct colors */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              onClick={() => setTimeframe('daily')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-shadow ${timeframe==='daily' ? 'text-white' : 'text-muted-foreground'}`}
              style={{ background: timeframe==='daily' ? 'linear-gradient(90deg,#6D5DF6,#9B6CFF)' : 'transparent', boxShadow: timeframe==='daily' ? '0 8px 30px rgba(109,93,246,0.18)' : 'none' }}
            >
              Today
            </button>

            <button
              onClick={() => setTimeframe('weekly')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-shadow ${timeframe==='weekly' ? 'text-white' : 'text-muted-foreground'}`}
              style={{ background: timeframe==='weekly' ? 'linear-gradient(90deg,#22C55E,#4FD1C5)' : 'transparent', boxShadow: timeframe==='weekly' ? '0 8px 30px rgba(34,197,94,0.12)' : 'none' }}
            >
              Last Week
            </button>

            <button
              onClick={() => setTimeframe('monthly')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-shadow ${timeframe==='monthly' ? 'text-white' : 'text-muted-foreground'}`}
              style={{ background: timeframe==='monthly' ? 'linear-gradient(90deg,#FACC15,#FFB86B)' : 'transparent', boxShadow: timeframe==='monthly' ? '0 8px 30px rgba(250,204,21,0.12)' : 'none' }}
            >
              Last Month
            </button>
          </div>
        </div>

        {/* Large reflection card */}
        <div className="mx-auto w-full max-w-md">
          <div className="glass-card rounded-3xl p-6 border border-[rgba(255,255,255,0.06)] shadow-[0_24px_60px_rgba(155,108,255,0.08)]">
            {/* Prompt Pills (stacked, timeframe-specific) */}
            <div className="space-y-3 mb-6">
              {promptChipsByTimeframe[timeframe].map((t, i) => {
                const pillBg = [
                  'linear-gradient(90deg,#ffb86b,#ff8fd6)',
                  'linear-gradient(90deg,#8a6df6,#b36aff)',
                  'linear-gradient(90deg,#6ad1c2,#4fd1c5)'
                ][i % 3];

                return (
                  <button
                    key={t}
                    onClick={() => insertPrompt(t)}
                    className="w-full text-left px-4 py-3 rounded-3xl text-sm font-medium text-white shadow-sm"
                    style={{ background: pillBg, boxShadow: '0 6px 20px rgba(0,0,0,0.18)' }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>

            {/* Mic and Recording Area */}
            <div className="flex flex-col items-center">
              <motion.button
                onClick={() => {
                  if (isRecording) stopRecording(); else startRecording();
                }}
                whileTap={{ scale: 0.98 }}
                className={`w-24 h-24 rounded-full flex items-center justify-center shadow-md transition-all relative ${isRecording ? 'ring-4 ring-[rgba(250,204,21,0.12)]' : ''}`}
                style={{ background: 'linear-gradient(135deg,#6D5DF6,#9B6CFF)' }}
              >
                {!isRecording ? (
                  <motion.div animate={{ scale: [1, 1.02, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                    <Mic className="w-7 h-7 text-white" />
                  </motion.div>
                ) : (
                  <div className="flex items-center gap-2 flex-col">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                    </div>
                    <div className="text-sm text-white">Recording {Math.floor(recordingTime/60)}:{(recordingTime%60).toString().padStart(2,'0')}</div>
                  </div>
                )}
              </motion.button>

              <p className="text-sm text-muted-foreground mt-4">Tap to start recording</p>

              <p className="text-sm text-muted-foreground mt-3 text-center">Hint: <span className="text-foreground font-semibold">{hints[timeframe]}</span></p>

              {/* Text input for reflection + suggestion chips derived from insights */}
              <div className="w-full mt-4">
                <textarea
                  id="reflect-input"
                  value={textValue}
                  onChange={(e) => setTextValue(e.target.value)}
                  placeholder={placeholderFor(timeframe)}
                  className="w-full min-h-[140px] rounded-2xl p-4 text-beige-foreground placeholder:text-muted-foreground focus:outline-none transition-all resize-none border-beige"
                  style={{ background: 'var(--beige)', boxShadow: '0 8px 20px rgba(0,0,0,0.06)' }}
                />

                <div className="flex items-center justify-between mt-2">
                  <div className="flex gap-2 flex-wrap">
                    {insights.map((ins, i) => {
                      const colors = [ 'linear-gradient(90deg,#6D5DF6,#9B6CFF)', 'linear-gradient(90deg,#22C55E,#4FD1C5)', 'linear-gradient(90deg,#FACC15,#FFB86B)' ];
                      const bg = colors[i % colors.length];
                      return (
                        <button
                          key={ins}
                          onClick={() => insertPrompt(`${ins} — How did that affect you?`)}
                          className="px-3 py-1 rounded-full text-sm text-white shadow-sm"
                          style={{ background: bg, minWidth: 120, textAlign: 'center' }}
                        >
                          {ins}
                        </button>
                      );
                    })}
                  </div>

                  <div className="text-xs text-muted-foreground">{textValue.length} chars</div>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">{showSavedIndicator ? 'Saved' : 'Autosave'}</div>
                  <button onClick={saveReflection} className="px-4 py-2 rounded-full bg-gradient-to-r from-accent to-primary text-white font-semibold shadow-lg">Save Reflection</button>
                </div>
              </div>
            </div>

          </div>
        </div>



      </MobileContent>

      <BottomNav />

      {/* Past Reflections Modal */}
      <AnimatePresence>
        {showPastModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end justify-center bg-background/60 backdrop-blur-sm p-4">
            <motion.div initial={{ y: 30 }} animate={{ y: 0 }} exit={{ y: 30 }} className="w-full max-w-md bg-card rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-foreground">Past Reflections</h3>
                <button onClick={() => setShowPastModal(false)} className="text-muted-foreground">Close</button>
              </div>

              <div className="space-y-3 max-h-[50vh] overflow-auto">
                {loadPastReflections().length === 0 && <div className="text-sm text-muted-foreground">No past reflections yet. Try recording or writing a short reflection to get started.</div>}
                {loadPastReflections().map(r => (
                  <div key={r.id} className="p-3 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.03)]">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-sm text-muted-foreground">{new Date(r.date).toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">{r.timeframe}</div>
                    </div>
                    <div className="text-sm text-foreground whitespace-pre-wrap">{r.text || r.transcription}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileLayout>
  );
}