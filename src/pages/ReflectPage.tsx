import { motion } from "framer-motion";
import { useState } from "react";
import { Mic, Square, Play, Pause, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileHeader, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";

type Mood = "calm" | "happy" | "stressed" | "neutral";

const moodOptions: { id: Mood; emoji: string; label: string }[] = [
  { id: "calm", emoji: "😌", label: "Calm" },
  { id: "happy", emoji: "😊", label: "Happy" },
  { id: "stressed", emoji: "😰", label: "Stressed" },
  { id: "neutral", emoji: "😐", label: "Neutral" },
];

export default function ReflectPage() {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecording, setHasRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setHasRecording(true);
      setTranscription("Today was a good day. I managed to stay focused during my morning work session. I'm feeling more balanced lately. Need to remember to take breaks more often.");
    } else {
      setIsRecording(true);
      setRecordingTime(0);
      // Simulate recording timer
      const interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      setTimeout(() => clearInterval(interval), 60000);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSave = () => {
    // Save reflection to localStorage
    const reflections = JSON.parse(localStorage.getItem("lifeflow_reflections") || "[]");
    reflections.push({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      transcription,
      mood: selectedMood,
    });
    localStorage.setItem("lifeflow_reflections", JSON.stringify(reflections));
    navigate("/");
  };

  return (
    <MobileLayout>
      <MobileHeader title="Reflect" subtitle="Your thoughts matter" />

      <MobileContent className="flex flex-col min-h-[calc(100vh-120px)]">
        {!hasRecording ? (
          // Recording State
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center"
          >
            {/* Recording Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={toggleRecording}
              className={`w-32 h-32 rounded-full flex items-center justify-center mb-6 ${
                isRecording ? "bg-destructive" : "gradient-primary"
              }`}
            >
              {isRecording ? (
                <Square className="w-12 h-12 text-destructive-foreground" fill="currentColor" />
              ) : (
                <Mic className="w-12 h-12 text-primary-foreground" />
              )}
            </motion.button>

            {isRecording && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center"
              >
                <p className="text-display text-foreground font-bold">{formatTime(recordingTime)}</p>
                <p className="text-caption text-muted-foreground mt-2">Recording...</p>
                
                {/* Pulsing indicator */}
                <div className="flex items-center justify-center gap-1 mt-4">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ scaleY: [1, 2, 1] }}
                      transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                      className="w-1 h-4 bg-destructive rounded-full"
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {!isRecording && (
              <div className="text-center">
                <p className="text-body text-muted-foreground mb-2">Tap to start recording</p>
                <p className="text-caption text-muted-foreground">Share how you're feeling today</p>
              </div>
            )}
          </motion.div>
        ) : (
          // Review State
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col"
          >
            {/* Playback */}
            <div className="glass-card rounded-2xl p-5 mb-6">
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 text-primary" />
                  ) : (
                    <Play className="w-6 h-6 text-primary" />
                  )}
                </button>
                <div className="flex-1">
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      animate={{ width: isPlaying ? "100%" : "0%" }}
                      transition={{ duration: 10 }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                </div>
                <span className="text-micro text-muted-foreground">0:45</span>
              </div>
            </div>

            {/* Transcription */}
            <div className="glass-card rounded-2xl p-5 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-primary" />
                <h3 className="text-caption font-medium text-foreground">Transcription</h3>
              </div>
              <textarea
                value={transcription}
                onChange={(e) => setTranscription(e.target.value)}
                className="w-full bg-transparent text-body text-foreground resize-none focus:outline-none min-h-[100px]"
                placeholder="Your transcribed text will appear here..."
              />
            </div>

            {/* Mood Selection */}
            <div className="mb-6">
              <h3 className="text-caption font-medium text-foreground mb-3">How are you feeling?</h3>
              <div className="flex gap-3">
                {moodOptions.map((mood) => (
                  <button
                    key={mood.id}
                    onClick={() => setSelectedMood(mood.id)}
                    className={`flex-1 py-3 rounded-xl flex flex-col items-center gap-1 transition-all ${
                      selectedMood === mood.id
                        ? "glass-elevated border-2 border-primary"
                        : "glass-card border-2 border-transparent"
                    }`}
                  >
                    <span className="text-2xl">{mood.emoji}</span>
                    <span className="text-micro text-muted-foreground">{mood.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSave}
              className="w-full py-4 rounded-2xl gradient-primary text-primary-foreground text-body-lg font-semibold mt-auto"
            >
              Save Reflection
            </button>
          </motion.div>
        )}
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}