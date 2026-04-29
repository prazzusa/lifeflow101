import { useState } from "react";
import { motion } from "framer-motion";
import { 
  User, Bell, Shield, Settings, Star, HelpCircle, Wine,
  ChevronRight, LogOut, Sparkles, Heart, Award, Link2, BookOpen
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { usePlan } from "@/hooks/usePlan";
import { TrialBanner } from "@/components/TrialBanner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const menuSections = [
  {
    title: "Account",
    items: [
      { icon: User, label: "Profile", description: "View and edit your details", path: "/more/profile" },
      { icon: Bell, label: "Notifications", description: "Customize alerts", path: "/more/notifications" },
      { icon: Shield, label: "Privacy", description: "Data & security", path: "/more/privacy" },
    ],
  },
  {
    title: "App",
    items: [
      { icon: Settings, label: "Settings", description: "App preferences", path: "/more/settings" },
      { icon: Star, label: "Rate Us", description: "Share your feedback", path: "/more/rate" },
      { icon: HelpCircle, label: "Help & Support", description: "Get assistance", path: "/more/help" },
    ],
  },
  {
    title: "Health & Rewards",
    items: [
      { icon: Link2, label: "Connect Health", description: "Sync steps & workouts", path: "/more/connect-health" },
      { icon: Award, label: "Badges", description: "View earned milestones", path: "/more/badges" },
      { icon: BookOpen, label: "Stories", description: "Monthly recaps & affirmations", path: "/more/stories" },
    ],
  },
];

export default function MorePage() {
  const navigate = useNavigate();
  const { plan, isTrialing, trialDaysLeft } = usePlan();
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);

  const planLabel =
    plan === "premium" ? "Premium" : plan === "standard" ? "Standard" : "Free";
  const subStatusText = isTrialing
    ? `Premium trial · ${trialDaysLeft} day${trialDaysLeft === 1 ? "" : "s"} left`
    : plan === "free"
    ? "Free plan · Tap to see Premium"
    : `${planLabel} plan · Manage`;

  const handleSignOut = async () => {
    // Clear all localStorage keys for this app
    const keysToRemove = Object.keys(localStorage).filter(key => 
      key.startsWith("goals360_")
    );
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    await supabase.auth.signOut();
    navigate("/welcome");
  };

  return (
    <MobileLayout>
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-[#6D5DF6]/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#6D5DF6]" />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] bg-clip-text text-transparent">
            More
          </h1>
        </div>
      </motion.header>

      <TrialBanner />

      <MobileContent className="space-y-6 px-4">
        {/* Subscription card */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          onClick={() => navigate("/upgrade")}
          whileTap={{ scale: 0.98 }}
          className={`w-full rounded-3xl p-5 border text-left ${
            plan === "premium"
              ? "border-amber-500/30 bg-gradient-to-br from-amber-500/15 to-amber-500/5"
              : plan === "standard"
              ? "border-teal-500/30 bg-gradient-to-br from-teal-500/15 to-teal-500/5"
              : "border-white/10 bg-white/5"
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              plan === "premium"
                ? "bg-amber-500/20 text-amber-300"
                : plan === "standard"
                ? "bg-teal-500/20 text-teal-300"
                : "bg-white/10 text-white/70"
            }`}>
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold text-foreground">{planLabel} plan</h3>
              <p className="text-xs text-[#B8B3D6] truncate">{subStatusText}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-[#8B87A6]" />
          </div>
        </motion.button>

        {/* Profile Card */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onClick={() => navigate("/more/profile")}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-[rgba(255,255,255,0.06)] rounded-3xl p-5 border border-[rgba(255,255,255,0.08)] text-left"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-foreground">Your Profile</h3>
              <p className="text-sm text-[#B8B3D6]">View and edit your details</p>
            </div>
            <ChevronRight className="w-5 h-5 text-[#8B87A6]" />
          </div>
        </motion.button>

        {/* Menu Sections */}
        {menuSections.map((section, sectionIndex) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + sectionIndex * 0.05 }}
          >
            <h3 className="text-sm font-semibold text-[#B8B3D6] mb-3 px-1">
              {section.title}
            </h3>
            <div className="bg-[rgba(255,255,255,0.06)] rounded-2xl border border-[rgba(255,255,255,0.08)] overflow-hidden">
              {section.items.map((item, itemIndex) => {
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.label}
                    onClick={() => navigate(item.path)}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full flex items-center gap-4 p-4 hover:bg-[rgba(255,255,255,0.02)] transition-colors ${
                      itemIndex < section.items.length - 1 ? "border-b border-[rgba(255,255,255,0.08)]" : ""
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[rgba(109,93,246,0.2)] flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#6D5DF6]" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-foreground">{item.label}</p>
                      <p className="text-xs text-[#8B87A6]">{item.description}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8B87A6]" />
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        ))}

        {/* Sign Out */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onClick={() => setShowSignOutDialog(true)}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-500/20 text-red-400 font-semibold"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </motion.button>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="text-center py-4"
        >
          <p className="text-xs text-[#8B87A6] flex items-center justify-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-400" /> for your wellbeing
          </p>
          <p className="text-xs text-[#8B87A6]/50 mt-1">v1.0.0</p>
        </motion.div>

        <div className="h-24" />
      </MobileContent>

      {/* Sign Out Dialog */}
      <AlertDialog open={showSignOutDialog} onOpenChange={setShowSignOutDialog}>
        <AlertDialogContent className="bg-[#1A1F2E] border-[rgba(255,255,255,0.08)]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Are you sure you want to sign out?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#8B87A6]">
              You'll need to sign in again to access your data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSignOut}
              className="bg-gradient-to-r from-red-500/80 to-red-600/80 text-white"
            >
              Sign Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNav />
    </MobileLayout>
  );
}
