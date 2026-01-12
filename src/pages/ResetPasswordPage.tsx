import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Mail, Loader2, Check, Eye, EyeOff } from "lucide-react";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { z } from "zod";

const emailSchema = z.string().trim().email({ message: "Please enter a valid email" });

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  
  // Mode: "request" for sending reset email, "reset" for setting new password
  const [mode, setMode] = useState<"request" | "reset">("request");
  
  // Request mode state
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  
  // Reset mode state
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  
  // Common state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    // Check if we have a valid recovery token in the URL
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.replace("#", ""));
    const type = params.get("type");
    
    if (hash.includes("access_token") && type === "recovery") {
      setMode("reset");
    } else {
      setMode("request");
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
  const canSubmitReset = allPasswordRulesMet && passwordsMatch && !isSubmitting;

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
      animate={{ opacity: met ? 1 : 0.7 }}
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

  const handleSendResetEmail = async () => {
    setEmailError(null);
    
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setEmailError(result.error.errors[0].message);
      return;
    }

    setIsSubmitting(true);
    await triggerHaptic();

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setEmailSent(true);
      toast.success("Reset email sent! Check your inbox.");
    } catch (error: any) {
      toast.error(error.message || "Failed to send reset email");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    if (!canSubmitReset) return;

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
        navigate("/auth");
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

  // Success state after password reset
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

  // Email sent confirmation
  if (emailSent) {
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
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center"
            >
              <Mail className="w-8 h-8 text-cyan-400" />
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-bold text-foreground mb-2"
            >
              Check Your Email
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-muted-foreground mb-6 max-w-sm"
            >
              We've sent a password reset link to <span className="text-foreground font-medium">{email}</span>. Click the link in your email to reset your password.
            </motion.p>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/auth")}
              className="px-6 py-3 rounded-2xl text-sm font-semibold bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950"
            >
              Back to Sign In
            </motion.button>
          </motion.div>
        </div>
      </MobileLayout>
    );
  }

  // Request reset email mode
  if (mode === "request") {
    return (
      <MobileLayout>
        <div className="min-h-screen flex flex-col relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E1117] via-[#141822] to-[#0E1117]" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-gradient-radial from-[#22D3EE]/10 via-transparent to-transparent blur-3xl" />

          <div className="relative z-10 flex flex-col flex-1 px-6 py-8">
            {/* Header */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/auth")}
              className="w-10 h-10 rounded-full flex items-center justify-center mb-8"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.10)",
              }}
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-[#E5E7EB]" />
            </motion.button>

            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-bold text-[#E5E7EB] mb-2"
              >
                Forgot Password?
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-sm text-[#9CA3AF] mb-8 max-w-sm"
              >
                Enter your email address and we'll send you a link to reset your password.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="w-full max-w-sm space-y-4"
              >
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full h-[54px] px-12 rounded-[18px] text-[#E5E7EB] placeholder:text-[#6B7280] transition-all duration-150 outline-none focus:ring-2 focus:ring-[#22D3EE]/40"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: emailError
                        ? "1px solid #FB7185"
                        : "1px solid rgba(255,255,255,0.08)",
                    }}
                    aria-label="Email address"
                    disabled={isSubmitting}
                    onKeyDown={(e) => e.key === "Enter" && handleSendResetEmail()}
                  />
                  {emailError && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-[#FB7185] text-sm mt-2 ml-1 text-left"
                    >
                      {emailError}
                    </motion.p>
                  )}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSendResetEmail}
                  disabled={isSubmitting || !email.trim()}
                  className="w-full h-[56px] rounded-[28px] gradient-primary text-primary-foreground font-semibold text-lg flex items-center justify-center gap-2 shadow-xl disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Send Reset Link"
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  onClick={() => navigate("/auth")}
                  className="text-[#22D3EE] text-sm hover:underline mt-4"
                  whileTap={{ scale: 0.98 }}
                >
                  Back to Sign In
                </motion.button>
              </motion.div>
            </div>
          </div>
        </div>
      </MobileLayout>
    );
  }

  // Reset password mode (with token)
  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1117] via-[#141822] to-[#0E1117]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-gradient-radial from-[#22D3EE]/10 via-transparent to-transparent blur-3xl" />

        <div className="relative z-10 flex flex-col flex-1 px-6 py-8">
          {/* Header */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/auth")}
            className="w-10 h-10 rounded-full flex items-center justify-center mb-8"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.10)",
            }}
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5 text-[#E5E7EB]" />
          </motion.button>

          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-bold text-[#E5E7EB] mb-2"
            >
              Reset Your Password
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-sm text-[#9CA3AF] mb-8 max-w-sm"
            >
              Create a new secure password for your account.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="w-full max-w-sm space-y-4 text-left"
            >
              {/* New Password */}
              <div>
                <label className="text-xs text-[#9CA3AF] ml-1">New password</label>
                <div className="relative mt-1">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="w-full h-[54px] pl-12 pr-12 rounded-[18px] text-[#E5E7EB] placeholder:text-[#6B7280] transition-all duration-150 outline-none focus:ring-2 focus:ring-[#22D3EE]/40"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#9CA3AF] transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-xs text-[#9CA3AF] ml-1">Confirm password</label>
                <div className="relative mt-1">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
                  <input
                    type={showRepeatPassword ? "text" : "password"}
                    value={repeatPassword}
                    onChange={(e) => setRepeatPassword(e.target.value)}
                    placeholder="Type it again"
                    className="w-full h-[54px] pl-12 pr-12 rounded-[18px] text-[#E5E7EB] placeholder:text-[#6B7280] transition-all duration-150 outline-none focus:ring-2 focus:ring-[#22D3EE]/40"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: repeatPassword && !passwordsMatch
                        ? "1px solid #FB7185"
                        : "1px solid rgba(255,255,255,0.08)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRepeatPassword(!showRepeatPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#9CA3AF] transition-colors"
                    aria-label={showRepeatPassword ? "Hide password" : "Show password"}
                  >
                    {showRepeatPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {repeatPassword && !passwordsMatch && (
                  <p className="text-xs text-[#FB7185] mt-1 ml-1">Passwords don't match</p>
                )}
              </div>

              {/* Password Rules */}
              <div
                className="rounded-2xl px-4 py-3 space-y-1.5"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {renderPasswordRule("8+ characters", passwordRules.length, "len")}
                {renderPasswordRule("Uppercase letter", passwordRules.upper, "upper")}
                {renderPasswordRule("Lowercase letter", passwordRules.lower, "lower")}
                {renderPasswordRule("Number", passwordRules.number, "num")}
                {renderPasswordRule("Special character (!@#$%^&*)", passwordRules.special, "special")}
              </div>

              {errorMessage && (
                <p className="text-xs text-[#FB7185] mt-1 ml-1">{errorMessage}</p>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleResetPassword}
                disabled={!canSubmitReset}
                className="w-full h-[56px] rounded-[28px] gradient-primary text-primary-foreground font-semibold text-lg flex items-center justify-center gap-2 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Lock className="w-5 h-5" />
                    Reset Password
                  </>
                )}
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
