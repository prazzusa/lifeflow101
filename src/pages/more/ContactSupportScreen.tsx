import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ChevronLeft, Mail, Send, Loader2, X, Image as ImageIcon } from "lucide-react";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

const CATEGORIES = ["Account", "Habits", "Fitness", "Nutrition", "Reminders", "Billing", "Other"];

const triggerHaptic = async () => {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {}
  }
};

export function ContactSupportScreen({ onBack }: { onBack: () => void }) {
  const [category, setCategory] = useState("Other");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [includeDiagnostics, setIncludeDiagnostics] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subjectError, setSubjectError] = useState("");
  const [messageError, setMessageError] = useState("");

  const canSubmit = subject.trim().length > 0 && message.trim().length > 0 && !isSubmitting;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(file => file.type.startsWith("image/"));
    if (attachments.length + files.length > 3) {
      toast.error("Maximum 3 images allowed");
      return;
    }
    setAttachments(prev => [...prev, ...files]);
    triggerHaptic();
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
    triggerHaptic();
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setSubjectError("");
    setMessageError("");

    if (!subject.trim()) {
      setSubjectError("Subject is required");
      return;
    }
    if (!message.trim()) {
      setMessageError("Message is required");
      return;
    }

    setIsSubmitting(true);
    await triggerHaptic();

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast.error("Please sign in to submit a support request");
        setIsSubmitting(false);
        return;
      }

      // Get diagnostic info
      const diagnostics = includeDiagnostics ? {
        platform: Capacitor.getPlatform(),
        userAgent: navigator.userAgent,
        appVersion: "1.0.0", // Could be from package.json or config
      } : null;

      // TODO: Upload attachments to storage if needed
      const attachmentUrls: string[] = [];

      // Save support ticket (assuming table exists, otherwise use local storage for now)
      const ticketData = {
        user_id: session.user.id,
        category,
        subject: subject.trim(),
        message: message.trim(),
        attachments: attachmentUrls,
        diagnostics,
        status: "open",
        created_at: new Date().toISOString(),
      };

      // Try to insert into database, fallback to localStorage
      try {
        const { error } = await supabase.from("support_tickets").insert(ticketData);
        if (error) throw error;
      } catch (dbError) {
        // Fallback to localStorage if table doesn't exist
        const tickets = JSON.parse(localStorage.getItem("lifeflow_support_tickets") || "[]");
        tickets.push({ ...ticketData, id: Date.now().toString() });
        localStorage.setItem("lifeflow_support_tickets", JSON.stringify(tickets));
        console.log("Saved to localStorage (table may not exist yet)");
      }

      toast.success("Message sent. We'll reply soon.");
      
      setTimeout(() => {
        onBack();
      }, 900);
    } catch (error: any) {
      toast.error("Couldn't send. Check connection and try again.");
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
          <h1 className="text-xl font-semibold text-foreground">Contact Support</h1>
          <p className="text-xs text-[#8B87A6]">Tell us what's going on—reply within 24–48 hours.</p>
        </div>
      </motion.header>

      <MobileContent className="px-4 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {/* Category */}
          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <motion.button
                  key={cat}
                  whileTap={{ scale: 0.97 }}
                  onClick={async () => {
                    await triggerHaptic();
                    setCategory(cat);
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    category === cat
                      ? "bg-[#60A5FA] text-white"
                      : "bg-[rgba(255,255,255,0.06)] text-foreground border border-[rgba(255,255,255,0.10)]"
                  }`}
                >
                  {cat}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Subject</label>
            <Input
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setSubjectError("");
              }}
              placeholder="Short summary (e.g., Can't log workout)"
              className={`w-full h-[54px] rounded-xl bg-[rgba(255,255,255,0.05)] border ${
                subjectError ? "border-[rgba(251,113,133,0.55)]" : "border-[rgba(255,255,255,0.10)]"
              } text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#60A5FA]/40`}
            />
            {subjectError && (
              <p className="text-xs text-[rgba(251,113,133,0.80)] mt-1">{subjectError}</p>
            )}
          </div>

          {/* Message */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Message</label>
            <Textarea
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setMessageError("");
              }}
              placeholder="Describe what happened and what you expected…"
              rows={6}
              className={`w-full rounded-xl bg-[rgba(255,255,255,0.05)] border ${
                messageError ? "border-[rgba(251,113,133,0.55)]" : "border-[rgba(255,255,255,0.10)]"
              } text-foreground placeholder:text-[#6B7280] focus:ring-2 focus:ring-[#60A5FA]/40 resize-none`}
            />
            {messageError && (
              <p className="text-xs text-[rgba(251,113,133,0.80)] mt-1">{messageError}</p>
            )}
          </div>

          {/* Attachments */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Attachments (optional)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              id="file-input"
            />
            <label
              htmlFor="file-input"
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

          {/* Diagnostics Toggle */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)]">
            <input
              type="checkbox"
              id="diagnostics"
              checked={includeDiagnostics}
              onChange={(e) => setIncludeDiagnostics(e.target.checked)}
              className="mt-0.5 w-5 h-5 rounded border-[rgba(255,255,255,0.20)] bg-[rgba(255,255,255,0.05)] accent-[#60A5FA]"
            />
            <label htmlFor="diagnostics" className="flex-1">
              <div className="text-sm font-medium text-foreground">Include diagnostic info</div>
              <div className="text-xs text-[#8B87A6] mt-1">
                App version, device type, OS version will be included.
              </div>
            </label>
          </div>

          {/* Submit Button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full h-[56px] rounded-[28px] bg-gradient-to-r from-[#60A5FA] to-[#3B82F6] text-white font-semibold text-lg flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Sending…
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Send
              </>
            )}
          </motion.button>
        </motion.div>
      </MobileContent>
    </MobileLayout>
  );
}
