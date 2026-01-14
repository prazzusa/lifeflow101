import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Star, Heart, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function RateScreen() {
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    // In a real app, this would send the feedback
    setSubmitted(true);
    toast.success("Thank you for your feedback!");
  };

  const handleOpenStore = () => {
    // This would open the app store in a real native app
    toast.info("Opening app store...");
  };

  if (submitted) {
    return (
      <MobileLayout>
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 pt-safe-top pb-4 flex items-center gap-3"
        >
          <button
            onClick={() => navigate("/more")}
            className="w-10 h-10 rounded-xl bg-[rgba(255,255,255,0.06)] flex items-center justify-center"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-xl font-semibold text-foreground">Rate Us</h1>
        </motion.header>

        <MobileContent className="flex flex-col items-center justify-center min-h-[60vh] px-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="w-20 h-20 rounded-full bg-gradient-to-br from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center mb-6"
          >
            <Heart className="w-10 h-10 text-white" />
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl font-semibold text-foreground mb-2"
          >
            Thank you!
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-[#B8B3D6] text-center mb-8"
          >
            Your feedback helps us improve GOALS360 for everyone.
          </motion.p>

          {rating >= 4 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                onClick={handleOpenStore}
                className="h-14 px-8 rounded-2xl bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] text-white font-semibold"
              >
                <ExternalLink className="w-5 h-5 mr-2" />
                Rate on App Store
              </Button>
            </motion.div>
          )}
        </MobileContent>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-safe-top pb-4 flex items-center gap-3"
      >
        <button
          onClick={() => navigate("/more")}
          className="w-10 h-10 rounded-xl bg-[rgba(255,255,255,0.06)] flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-xl font-semibold text-foreground">Rate Us</h1>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center mx-auto mb-4">
            <Star className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">
            Enjoying GOALS360?
          </h2>
          <p className="text-sm text-[#B8B3D6]">
            If you're enjoying the app, we'd love your feedback.
          </p>
        </motion.div>

        {/* Star rating */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center gap-3"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <motion.button
              key={star}
              onClick={() => setRating(star)}
              whileTap={{ scale: 0.9 }}
              className="p-2"
            >
              <Star
                className={`w-10 h-10 transition-all ${
                  star <= rating
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-[rgba(255,255,255,0.2)]"
                }`}
              />
            </motion.button>
          ))}
        </motion.div>

        {/* Feedback text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-3"
        >
          <label className="text-sm font-medium text-[#B8B3D6]">
            Tell us more (optional)
          </label>
          <Textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="What do you love? What can we improve?"
            className="min-h-[120px] bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground placeholder:text-[#8B87A6] rounded-2xl resize-none"
          />
        </motion.div>

        {/* Submit button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Button
            onClick={handleSubmit}
            className="w-full h-14 rounded-2xl bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] text-white font-semibold text-base"
          >
            Submit Feedback
          </Button>
        </motion.div>

        {/* Note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="text-xs text-[#8B87A6] text-center"
        >
          No pressure – we're just grateful you're here.
        </motion.p>

        <div className="h-8" />
      </MobileContent>
    </MobileLayout>
  );
}
