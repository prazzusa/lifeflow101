import { motion } from "framer-motion";
import { useState } from "react";
import { ChevronLeft, Lightbulb, Loader2, Link as LinkIcon } from "lucide-react";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const REASON_CHIPS = ["Saves time", "Improves motivation", "Better insights", "Accessibility", "Other"];
const PRIORITIES = ["Nice to have", "Important", "Must have"];
const AUDIENCES = ["Beginners", "Busy professionals", "Fitness-focused", "Budget-focused", "Everyone"];

const triggerHaptic = async () => {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {}
  }
};

export function FeatureRequestScreen({ onBack }: { onBack: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [reasonText, setReasonText] = useState("");
  const [priority, setPriority] = useState("Nice to have");
  const [selectedAudiences, setSelectedAudiences] = useState<string[]>([]);
  const [referenceUrl, setReferenceUrl] = useState("");
  const [allowUpvotes, setAllowUpvotes] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = title.trim().length > 0 && description.trim().length > 0;

  const handleReasonToggle = (reason: string) => {
    setSelectedReasons(prev =>
      prev.includes(reason) ? prev.filter(r => r !== reason) : [...prev, reason]
    );
    triggerHaptic();
  };

  const handleAudienceToggle = (audience: string) => {
    setSelectedAudiences(prev =>
      prev.includes(audience) ? prev.filter(a => a !== audience) : [...prev, audience]
    );
    triggerHaptic();
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setIsSubmitting(true);
    await triggerHaptic();

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast.error("Please sign in to submit a feature request");
        setIsSubmitting(false);
        return;
      }

      const featureData = {
        user_id: session.user.id,
        title: title.trim(),
        description: description.trim(),
        reason_tags: selectedReasons,
        reason_text: reasonText.trim() || null,
        priority,
        audience_tags: selectedAudiences,
        reference_url: referenceUrl.trim() || null,
        allow_upvotes: allowUpvotes,
        status: "submitted",
        created_at: new Date().toISOString(),
      };

      try {
        const { error } = await supabase.from("feature_requests").insert(featureData);
        if (error) throw error;
      } catch (dbError) {
        const requests = JSON.parse(localStorage.getItem("lifeflow_feature_requests") || "[]");
        requests.push({ ...featureData, id: Date.now().toString() });
        localStorage.setItem("lifeflow_feature_requests", JSON.stringify(requests));
      }

      toast.success("Request sent. We read every suggestion.");
      setTimeout(() => onBack(), 900);
    } catch (error: any) {
      toast.error("Submission failed. Try again.");
      setIsSubmitting(false);
    }
  };

  const isValidUrl = (url: string) => {
    if (!url.trim()) return true;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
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
          <h1 className="text-xl font-semibold text-foreground">Feature Requests</h1>
          <p className="text-xs text-[#8B87A6]">Tell us what would make LifeFlow better for you.</p>
        </div>
      </motion.header>

      <MobileContent className="px-4 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {/* Feature Title */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Feature name</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Name of the feature"
              className="w-full h-[54px] rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.10)] text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#A78BFA]/40"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Describe the feature</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What would this feature do? How would it work?"
              rows={5}
              className="w-full rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.10)] text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#A78BFA]/40 resize-none"
            />
          </div>

          {/* Why it matters */}
          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">Why it matters (optional)</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {REASON_CHIPS.map((reason) => (
                <motion.button
                  key={reason}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleReasonToggle(reason)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    selectedReasons.includes(reason)
                      ? "bg-[#A78BFA]/20 border border-[#A78BFA]/50 text-[#A78BFA]"
                      : "bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-foreground"
                  }`}
                >
                  {reason}
                </motion.button>
              ))}
            </div>
            <Textarea
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder="Tell us your reason…"
              rows={3}
              className="w-full rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.10)] text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#A78BFA]/40 resize-none"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">Priority (optional)</label>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map((pri) => (
                <motion.button
                  key={pri}
                  whileTap={{ scale: 0.97 }}
                  onClick={async () => {
                    await triggerHaptic();
                    setPriority(pri);
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    priority === pri
                      ? "bg-[#A78BFA] text-white"
                      : "bg-[rgba(255,255,255,0.06)] text-foreground border border-[rgba(255,255,255,0.10)]"
                  }`}
                >
                  {pri}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Who is it for */}
          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">Who is it for?</label>
            <div className="flex flex-wrap gap-2">
              {AUDIENCES.map((audience) => (
                <motion.button
                  key={audience}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAudienceToggle(audience)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    selectedAudiences.includes(audience)
                      ? "bg-[#A78BFA]/20 border border-[#A78BFA]/50 text-[#A78BFA]"
                      : "bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-foreground"
                  }`}
                >
                  {audience}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Reference URL */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Mock / reference link (optional)</label>
            <div className="relative">
              <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B87A6]" />
              <Input
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://example.com"
                className={`w-full h-[54px] pl-10 pr-4 rounded-xl bg-[rgba(255,255,255,0.05)] border ${
                  referenceUrl && !isValidUrl(referenceUrl) ? "border-[rgba(251,113,133,0.55)]" : "border-[rgba(255,255,255,0.10)]"
                } text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#A78BFA]/40`}
              />
            </div>
            {referenceUrl && !isValidUrl(referenceUrl) && (
              <p className="text-xs text-[rgba(251,113,133,0.80)] mt-1">Please enter a valid URL</p>
            )}
          </div>

          {/* Upvote toggle */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)]">
            <input
              type="checkbox"
              id="upvotes"
              checked={allowUpvotes}
              onChange={(e) => setAllowUpvotes(e.target.checked)}
              className="mt-0.5 w-5 h-5 rounded border-[rgba(255,255,255,0.20)] bg-[rgba(255,255,255,0.05)] accent-[#A78BFA]"
            />
            <label htmlFor="upvotes" className="flex-1">
              <div className="text-sm font-medium text-foreground">Allow others to upvote</div>
              <div className="text-xs text-[#8B87A6] mt-1">
                Want to support this idea? Let others upvote your suggestion.
              </div>
            </label>
          </div>

          {/* Submit Button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full h-[56px] rounded-[28px] bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] text-white font-semibold text-lg flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                <Lightbulb className="w-5 h-5" />
                Send Request
              </>
            )}
          </motion.button>
        </motion.div>
      </MobileContent>
    </MobileLayout>
  );
}
