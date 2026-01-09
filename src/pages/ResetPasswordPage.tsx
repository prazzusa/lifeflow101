import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Loader2, Check } from "lucide-react";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isValidToken, setIsValidToken] = useState(true);

  useEffect(() => {
    // Check if we have a valid recovery token in the URL
    const hash = window.location.hash;
    if (!hash.includes("access_token")) {
      setIsValidToken(false);
    }
  }, []);

  const passwordRules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*]/.test(password),
  };

  const allPasswordRulesMet =
    passwordRules.length &&
    passwordRules.upper &&
    passwordRules.lower &&
    passwordRules.number &&
    passwordRules.special;

  const passwordsMatch = password === repeatPassword && repeatPassword.length > 0;

  const canSubmit = allPasswordRulesMet && passwordsMatch && !isSubmitting;

  const triggerHaptic = async () => {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      // ignore
    }
  };

  const renderPasswordRule = (label: string, met: boolean, key: string) => (
    <motion.div
      key={key}
      layout
      className="flex items-center gap-2 text-xs text-muted-foreground"
      initial={false}
      animate={{ opacity: met ? 1 : 0.7, x: met ? 0 : 0 }}
      transition={{ duration: 0.12 }}
    >
      <div
        className={`w-4 h-4 rounded-full flex items-center justify-center border ${
          met ? "border-cyan-400 bg-cyan-500/20" : "border-border"
        }`}
      >
        {met && <Check className="w-3 h-3 text-cyan-300" />}
      </div>
      <span>{label}</span>
    </motion.div>
  );

  const handleResetPassword = async () => {
    if (!canSubmit) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    await triggerHaptic();

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setSuccessMessage("Password updated successfully!");
      toast.success("Your password has been reset.");

      setTimeout(() => {
        navigate("/onboarding");
      }, 2000);
    } catch (error: any) {
      const msg = (error?.message || "Failed to reset password").toLowerCase();
      if (msg.includes("password")) {
        setErrorMessage("Your password needs to meet the requirements below.");
      } else {
        setErrorMessage(error.message || "Failed to reset password");
      }
      setIsSubmitting(false);
    }
  };

  if (!isValidToken) {
    return (
      <MobileLayout>
        <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-background">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-bold text-foreground mb-2"
            >
              Invalid Reset Link
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-muted-foreground mb-6 max-w-sm"
            >
              This password reset link has expired or is invalid. Please request a new one.
            </motion.p>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/onboarding")}
              className="px-6 py-3 rounded-2xl text-sm font-semibold bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950"
            >
              Return to Sign In
            </motion.button>
          </motion.div>
        </div>
      </MobileLayout>
    );
  }

  if (successMessage) {
    return (
      <MobileLayout>
        <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-background">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center"
            >
              <Check className="w-8 h-8 text-emerald-400" />
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-bold text-foreground mb-2"
            >
              Password Reset
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-muted-foreground mb-6 max-w-sm"
            >
              {successMessage}
            </motion.p>
          </motion.div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <div className="pt-8 min-h-screen flex flex-col px-6 pb-8">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/onboarding")}
          className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </motion.button>

        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold text-foreground mb-2"
          >
            Reset your password
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-muted-foreground mb-8 max-w-sm"
          >
            Create a new secure password for your account.
          </motion.p>

          <div className="w-full max-w-sm space-y-4 text-left">
            <div>
              <label className="text-xs text-muted-foreground">New password</label>
              <div className="relative mt-1">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="w-full pl-9 pr-4 py-3 rounded-2xl bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-400/35 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground">Confirm password</label>
              <div className="relative mt-1">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                  placeholder="Type it again"
                  className={`w-full pl-9 pr-4 py-3 rounded-2xl bg-white/5 border ${
                    repeatPassword && !passwordsMatch ? "border-red-500/35" : "border-white/10"
                  } focus:outline-none focus:ring-2 focus:ring-cyan-400/35 text-sm text-foreground placeholder:text-muted-foreground/70 transition-shadow`}
                />
              </div>
              {repeatPassword && !passwordsMatch && (
                <p className="text-xs text-red-400/80 mt-1">Passwords dont match</p>
              )}
            </div>

            <div className="rounded-2xl bg-white/3 border border-white/10 px-4 py-3 space-y-1.5">
              {renderPasswordRule("8+ characters", passwordRules.length, "len")}
              {renderPasswordRule("Uppercase letter", passwordRules.upper, "upper")}
              {renderPasswordRule("Lowercase letter", passwordRules.lower, "lower")}
              {renderPasswordRule("Number", passwordRules.number, "num")}
              {renderPasswordRule("Special character", passwordRules.special, "special")}
            </div>

            {errorMessage && (
              <p className="text-xs text-red-400/80 mt-1">{errorMessage}</p>
            )}

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleResetPassword}
              disabled={!canSubmit}
              className={`w-full py-3.5 px-6 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                canSubmit
                  ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg"
                  : "bg-white/5 text-muted-foreground opacity-45"
              }`}
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              <span>Reset Password</span>
            </motion.button>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
