import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowLeft, Mail, Lock, Eye, EyeOff, Sparkles, Loader2, KeyRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { z } from "zod";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

// Validation schemas
const emailSchema = z.string().trim().email({ message: "Please enter a valid email" });
const passwordSchema = z.string().min(6, { message: "Password must be at least 6 characters" });

export default function AuthPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirmPassword?: string; otp?: string }>({});
  
  // OTP verification state
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpExpiresAt, setOtpExpiresAt] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  // Countdown timer for OTP expiration
  useEffect(() => {
    if (!otpExpiresAt) return;
    
    const interval = setInterval(() => {
      const now = new Date();
      const diff = Math.max(0, Math.floor((otpExpiresAt.getTime() - now.getTime()) / 1000));
      setTimeLeft(diff);
      
      if (diff === 0) {
        clearInterval(interval);
        toast.error("Verification code has expired. Please request a new one.");
        setShowOtpInput(false);
        setOtpValue("");
        setPendingEmail("");
        setOtpExpiresAt(null);
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [otpExpiresAt]);

  // Format time left as MM:SS
  const formatTimeLeft = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Check if already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // First check localStorage
        const hasOnboarded = localStorage.getItem("goals360_onboarded") === "true";
        if (hasOnboarded) {
          navigate("/", { replace: true });
          return;
        }
        
        // Check database for existing profile
        try {
          const { data: profile } = await supabase
            .from("profiles")
            .select("id")
            .eq("user_id", session.user.id)
            .single();
          
          if (profile) {
            // User has a profile, they've completed onboarding
            localStorage.setItem("goals360_onboarded", "true");
            navigate("/", { replace: true });
            return;
          }
        } catch {
          // No profile found, proceed to onboarding
        }
        
        // User verified but hasn't onboarded - route to onboarding
        navigate("/onboarding", { replace: true });
      }
    };
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        // First check localStorage
        const hasOnboarded = localStorage.getItem("goals360_onboarded") === "true";
        if (hasOnboarded) {
          navigate("/");
          return;
        }
        
        // Check database for existing profile (defer to avoid deadlock)
        setTimeout(async () => {
          try {
            const { data: profile } = await supabase
              .from("profiles")
              .select("id")
              .eq("user_id", session.user.id)
              .single();
            
            if (profile) {
              // User has a profile, they've completed onboarding
              localStorage.setItem("goals360_onboarded", "true");
              navigate("/");
            } else {
              navigate("/onboarding");
            }
          } catch {
            // No profile found, proceed to onboarding
            navigate("/onboarding");
          }
        }, 0);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const validateForm = () => {
    const newErrors: typeof errors = {};
    
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) {
      newErrors.email = emailResult.error.errors[0].message;
    }

    const passwordResult = passwordSchema.safeParse(password);
    if (!passwordResult.success) {
      newErrors.password = passwordResult.error.errors[0].message;
    }

    if (!isLogin && password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setErrors({});

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        toast.success("Welcome back!");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        
        // Check if user needs to confirm email via OTP
        if (data.user && !data.session) {
          setPendingEmail(email.trim());
          setShowOtpInput(true);
          // Set expiration to 15 minutes from now
          setOtpExpiresAt(new Date(Date.now() + 15 * 60 * 1000));
          setTimeLeft(15 * 60);
          toast.success("Check your email for a 6-digit verification code. Look for the code in your confirmation email!", {
            duration: 8000,
          });
        } else {
          toast.success("Account created successfully!");
        }
      }
    } catch (error: any) {
      const message = error.message || "Something went wrong";
      if (message.includes("Invalid login credentials")) {
        setErrors({ email: "Invalid email or password" });
      } else if (message.includes("User already registered")) {
        setErrors({ email: "This email is already registered" });
      } else {
        toast.error(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpValue.length !== 6) {
      setErrors({ otp: "Please enter the complete 6-digit code" });
      return;
    }
    
    setIsLoading(true);
    setErrors({});

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: pendingEmail,
        token: otpValue,
        type: "signup",
      });
      
      if (error) throw error;
      
      toast.success("Email verified successfully!");
      // Auth state change listener will handle navigation
    } catch (error: any) {
      const message = error.message || "Verification failed";
      if (message.includes("expired") || message.includes("invalid")) {
        setErrors({ otp: "Invalid or expired code. Please try again." });
      } else {
        setErrors({ otp: message });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: pendingEmail,
      });
      
      if (error) throw error;
      
      // Reset expiration timer
      setOtpExpiresAt(new Date(Date.now() + 15 * 60 * 1000));
      setTimeLeft(15 * 60);
      setOtpValue("");
      toast.success("A new verification code has been sent to your email!");
    } catch (error: any) {
      toast.error(error.message || "Failed to resend code");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClasses = `
    w-full h-[54px] px-12 rounded-[18px] text-[#E5E7EB] placeholder:text-[#6B7280]
    transition-all duration-150 outline-none
    focus:ring-2 focus:ring-[#22D3EE]/40
  `;

  return (
    <MobileLayout>
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1117] via-[#141822] to-[#0E1117]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-gradient-radial from-[#22D3EE]/10 via-transparent to-transparent blur-3xl" />

        {/* Content */}
        <div className="relative z-10 flex flex-col flex-1 px-6 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 mb-8"
          >
            <motion.button
              onClick={() => navigate("/welcome")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.10)",
              }}
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-[#E5E7EB]" />
            </motion.button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold text-[#E5E7EB]">GOALS360</span>
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-[#E5E7EB] mb-2">
              {isLogin ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="text-[#9CA3AF]">
              {isLogin
                ? "Sign in to continue your journey"
                : "Start your wellness journey today"}
            </p>
          </motion.div>

          {/* OTP Verification Form */}
          {showOtpInput ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex-1 flex flex-col"
            >
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#22D3EE]/20 to-[#22D3EE]/5 flex items-center justify-center mb-4">
                  <KeyRound className="w-8 h-8 text-[#22D3EE]" />
                </div>
                <h2 className="text-xl font-semibold text-[#E5E7EB] mb-2">
                  Verify Your Email
                </h2>
                <p className="text-[#9CA3AF] text-sm">
                  Enter the 6-digit code sent to
                </p>
                <p className="text-[#22D3EE] font-medium">{pendingEmail}</p>
                
                {/* Countdown Timer */}
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-[#9CA3AF] text-sm">Code expires in:</span>
                  <span className={`font-mono font-semibold ${timeLeft < 60 ? 'text-[#FB7185]' : 'text-[#22D3EE]'}`}>
                    {formatTimeLeft(timeLeft)}
                  </span>
                </div>
              </div>

              {/* OTP Input */}
              <div className="flex justify-center mb-6">
                <InputOTP
                  value={otpValue}
                  onChange={setOtpValue}
                  maxLength={6}
                  disabled={isLoading}
                >
                  <InputOTPGroup className="gap-2">
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        className="w-12 h-14 text-xl font-semibold rounded-xl bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.08)] text-[#E5E7EB]"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {errors.otp && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[#FB7185] text-sm text-center mb-4"
                >
                  {errors.otp}
                </motion.p>
              )}

              {/* Verify Button */}
              <motion.button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isLoading || otpValue.length !== 6}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full h-[56px] rounded-[28px] gradient-primary text-primary-foreground font-semibold text-lg flex items-center justify-center gap-2 shadow-xl disabled:opacity-70 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Verify Email"
                )}
              </motion.button>

              {/* Resend Code */}
              <div className="mt-6 text-center">
                <span className="text-[#9CA3AF]">Didn't receive the code? </span>
                <motion.button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isLoading}
                  className="text-[#22D3EE] font-medium hover:underline disabled:opacity-50"
                  whileTap={{ scale: 0.98 }}
                >
                  Resend
                </motion.button>
              </div>

              {/* Back to Sign Up */}
              <motion.button
                type="button"
                onClick={() => {
                  setShowOtpInput(false);
                  setOtpValue("");
                  setPendingEmail("");
                  setOtpExpiresAt(null);
                  setErrors({});
                }}
                className="mt-4 text-[#9CA3AF] text-sm hover:text-[#E5E7EB] transition-colors"
                whileTap={{ scale: 0.98 }}
              >
                ← Back to sign up
              </motion.button>
            </motion.div>
          ) : (
            /* Regular Auth Form */
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onSubmit={handleSubmit}
              className="flex-1 flex flex-col"
            >
              <div className="space-y-4">
                {/* Email Input */}
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className={inputClasses}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: errors.email
                        ? "1px solid #FB7185"
                        : "1px solid rgba(255,255,255,0.08)",
                    }}
                    aria-label="Email address"
                    disabled={isLoading}
                  />
                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-[#FB7185] text-sm mt-2 ml-1"
                    >
                      {errors.email}
                    </motion.p>
                  )}
                </div>

                {/* Password Input */}
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className={inputClasses}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: errors.password
                        ? "1px solid #FB7185"
                        : "1px solid rgba(255,255,255,0.08)",
                    }}
                    aria-label="Password"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#9CA3AF] transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-[#FB7185] text-sm mt-2 ml-1"
                    >
                      {errors.password}
                    </motion.p>
                  )}
                </div>

                {/* Confirm Password (Sign Up only) */}
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="relative"
                  >
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      className={inputClasses}
                      style={{
                        background: "rgba(255,255,255,0.05)",
                        border: errors.confirmPassword
                          ? "1px solid #FB7185"
                          : "1px solid rgba(255,255,255,0.08)",
                      }}
                      aria-label="Confirm password"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#9CA3AF] transition-colors"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                    {errors.confirmPassword && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[#FB7185] text-sm mt-2 ml-1"
                      >
                        {errors.confirmPassword}
                      </motion.p>
                    )}
                  </motion.div>
                )}
              </div>

              {/* Forgot Password (Login only) */}
              {isLogin && (
                <motion.button
                  type="button"
                  onClick={() => navigate("/reset-password")}
                  className="text-[#22D3EE] text-sm mt-4 self-end hover:underline"
                  whileTap={{ scale: 0.98 }}
                >
                  Forgot password?
                </motion.button>
              )}

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full h-[56px] mt-8 rounded-[28px] gradient-primary text-primary-foreground font-semibold text-lg flex items-center justify-center gap-2 shadow-xl disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                aria-label={isLogin ? "Sign in" : "Create account"}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isLogin ? (
                  "Sign In"
                ) : (
                  "Create Account"
                )}
              </motion.button>

              {/* Toggle Login/Signup */}
              <div className="mt-6 text-center">
                <span className="text-[#9CA3AF]">
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                </span>
                <motion.button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setErrors({});
                    setPassword("");
                    setConfirmPassword("");
                  }}
                  className="text-[#22D3EE] font-medium hover:underline"
                  whileTap={{ scale: 0.98 }}
                >
                  {isLogin ? "Sign up" : "Sign in"}
                </motion.button>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.10)" }} />
                <span className="text-sm text-[#9CA3AF]">or continue with</span>
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.10)" }} />
              </div>

              {/* Google Sign In */}
              <motion.button
                type="button"
                onClick={async () => {
                  setIsLoading(true);
                  try {
                    const { error } = await supabase.auth.signInWithOAuth({
                      provider: "google",
                      options: {
                        redirectTo: `${window.location.origin}/`,
                      },
                    });
                    if (error) throw error;
                  } catch (error: any) {
                    toast.error(error.message || "Failed to sign in with Google");
                    setIsLoading(false);
                  }
                }}
                disabled={isLoading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full h-[54px] rounded-[27px] flex items-center justify-center gap-3 transition-all disabled:opacity-70"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
                aria-label="Continue with Google"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="font-medium text-[#E5E7EB]">Continue with Google</span>
              </motion.button>

              {/* Footer */}
              <p className="text-center text-[13px] text-[#6B7280] mt-8">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </p>
            </motion.form>
          )}
        </div>
      </div>
    </MobileLayout>
  );
}
