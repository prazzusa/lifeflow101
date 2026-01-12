import { motion } from "framer-motion";
import { useState } from "react";
import { ChevronLeft, Bug, Loader2, Plus, X, Image as ImageIcon } from "lucide-react";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const SEVERITIES = ["Minor", "Annoying", "Major", "Blocking"];
const AREAS = ["Home", "Habits", "Workout", "Food", "Weight", "Insights", "Reminders", "Settings", "Other"];

const triggerHaptic = async () => {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {}
  }
};

export function ReportBugScreen({ onBack }: { onBack: () => void }) {
  const [title, setTitle] = useState("");
  const [happened, setHappened] = useState("");
  const [expected, setExpected] = useState("");
  const [steps, setSteps] = useState<string[]>(["", "", ""]);
  const [severity, setSeverity] = useState("Annoying");
  const [area, setArea] = useState("Other");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [includeLogs, setIncludeLogs] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = title.trim().length > 0 && happened.trim().length > 0 && steps.some(s => s.trim().length > 0);

  const handleAddStep = () => {
    if (steps.length < 10) {
      setSteps([...steps, ""]);
      triggerHaptic();
    }
  };

  const handleStepChange = (index: number, value: string) => {
    const newSteps = [...steps];
    newSteps[index] = value;
    setSteps(newSteps);
  };

  const handleRemoveStep = (index: number) => {
    if (steps.length > 1) {
      setSteps(steps.filter((_, i) => i !== index));
      triggerHaptic();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(file => file.type.startsWith("image/"));
    setAttachments(prev => [...prev, ...files]);
    triggerHaptic();
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
    triggerHaptic();
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setIsSubmitting(true);
    await triggerHaptic();

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast.error("Please sign in to report a bug");
        setIsSubmitting(false);
        return;
      }

      const diagnostics = includeLogs ? {
        platform: Capacitor.getPlatform(),
        userAgent: navigator.userAgent,
      } : null;

      const attachmentUrls: string[] = [];

      const bugData = {
        user_id: session.user.id,
        title: title.trim(),
        happened: happened.trim(),
        expected: expected.trim() || null,
        steps: steps.filter(s => s.trim().length > 0),
        severity,
        area,
        attachments: attachmentUrls,
        diagnostics,
        status: "new",
        created_at: new Date().toISOString(),
      };

      try {
        const { error } = await supabase.from("bug_reports").insert(bugData);
        if (error) throw error;
      } catch (dbError) {
        const bugs = JSON.parse(localStorage.getItem("lifeflow_bug_reports") || "[]");
        bugs.push({ ...bugData, id: Date.now().toString() });
        localStorage.setItem("lifeflow_bug_reports", JSON.stringify(bugs));
      }

      toast.success("Bug submitted. Thank you!");
      setTimeout(() => onBack(), 900);
    } catch (error: any) {
      toast.error("Submission failed. Try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-4 flex items-center gap-3"
      >
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={async () => {
            await triggerHaptic();
            onBack();
          }}
          className="w-10 h-10 rounded-xl bg-[rgba(255,255,255,0.06)] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </motion.button>
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-foreground">Report a Bug</h1>
          <p className="text-xs text-[#8B87A6]">Help us fix issues faster.</p>
        </div>
      </motion.header>

      <MobileContent className="px-4 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {/* Bug Title */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Bug Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief description of the bug"
              className="w-full h-[54px] rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.10)] text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#FBBF24]/40"
            />
          </div>

          {/* What happened */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">What happened?</label>
            <Textarea
              value={happened}
              onChange={(e) => setHappened(e.target.value)}
              placeholder="Describe what happened"
              rows={4}
              className="w-full rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.10)] text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#FBBF24]/40 resize-none"
            />
          </div>

          {/* What did you expect */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">What did you expect? (optional)</label>
            <Textarea
              value={expected}
              onChange={(e) => setExpected(e.target.value)}
              placeholder="What should have happened instead"
              rows={3}
              className="w-full rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.10)] text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#FBBF24]/40 resize-none"
            />
          </div>

          {/* Steps to reproduce */}
          <div className="p-4 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)]">
            <label className="text-sm font-medium text-foreground mb-3 block">Steps to reproduce</label>
            <div className="space-y-3">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="flex items-start gap-2"
                >
                  <span className="text-xs text-[#8B87A6] mt-3 flex-shrink-0">{index + 1}.</span>
                  <Input
                    value={step}
                    onChange={(e) => handleStepChange(index, e.target.value)}
                    placeholder={`Step ${index + 1}`}
                    className="flex-1 h-[44px] rounded-lg bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.10)] text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#FBBF24]/40"
                  />
                  {steps.length > 1 && (
                    <button
                      onClick={() => handleRemoveStep(index)}
                      className="mt-2 p-1 rounded hover:bg-[rgba(255,255,255,0.1)]"
                    >
                      <X className="w-4 h-4 text-[#8B87A6]" />
                    </button>
                  )}
                </motion.div>
              ))}
              {steps.length < 10 && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleAddStep}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-sm text-foreground hover:bg-[rgba(255,255,255,0.08)] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add step
                </motion.button>
              )}
            </div>
          </div>

          {/* Severity */}
          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">Severity</label>
            <div className="flex flex-wrap gap-2">
              {SEVERITIES.map((sev) => (
                <motion.button
                  key={sev}
                  whileTap={{ scale: 0.97 }}
                  onClick={async () => {
                    await triggerHaptic();
                    setSeverity(sev);
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    severity === sev
                      ? "bg-[#FBBF24] text-black"
                      : "bg-[rgba(255,255,255,0.06)] text-foreground border border-[rgba(255,255,255,0.10)]"
                  }`}
                >
                  {sev}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Where did it happen */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Where did it happen?</label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full h-[54px] rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.10)] text-foreground px-4 focus:ring-2 focus:ring-[#FBBF24]/40"
            >
              {AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          {/* Attachments */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Attachments</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              id="bug-file-input"
            />
            <label
              htmlFor="bug-file-input"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] cursor-pointer hover:bg-[rgba(255,255,255,0.08)] transition-colors"
            >
              <ImageIcon className="w-4 h-4 text-foreground" />
              <span className="text-sm text-foreground">Add screenshot</span>
            </label>
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {attachments.map((file, index) => (
                  <div
                    key={index}
                    className="relative px-3 py-2 rounded-lg bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.10)] flex items-center gap-2"
                  >
                    <ImageIcon className="w-4 h-4 text-foreground" />
                    <span className="text-xs text-foreground max-w-[120px] truncate">{file.name}</span>
                    <button
                      onClick={() => handleRemoveAttachment(index)}
                      className="ml-1 p-0.5 rounded hover:bg-[rgba(255,255,255,0.1)]"
                    >
                      <X className="w-3 h-3 text-foreground" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Include logs toggle */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)]">
            <input
              type="checkbox"
              id="logs"
              checked={includeLogs}
              onChange={(e) => setIncludeLogs(e.target.checked)}
              className="mt-0.5 w-5 h-5 rounded border-[rgba(255,255,255,0.20)] bg-[rgba(255,255,255,0.05)] accent-[#FBBF24]"
            />
            <label htmlFor="logs" className="flex-1">
              <div className="text-sm font-medium text-foreground">Include device logs</div>
              <div className="text-xs text-[#8B87A6] mt-1">
                Includes non-personal diagnostic logs.
              </div>
            </label>
          </div>

          {/* Submit Button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full h-[56px] rounded-[28px] bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-black font-semibold text-lg flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Submitting…
              </>
            ) : (
              <>
                <Bug className="w-5 h-5" />
                Submit Bug
              </>
            )}
          </motion.button>
        </motion.div>
      </MobileContent>
    </MobileLayout>
  );
}
