import { motion, AnimatePresence } from "framer-motion";
import { 
  Settings, User, Bell, Shield, HelpCircle, 
  LogOut, ChevronRight, Sparkles, Star, Wine
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

const accountItems = [
  {
    icon: User,
    label: "Profile",
    description: "Name, email, age range, units",
    path: "/settings", // Profile details live in Settings for now
  },
  {
    icon: Bell,
    label: "Notifications",
    description: "Habit, workout, and reflection alerts",
    path: "/settings",
  },
  {
    icon: Shield,
    label: "Privacy",
    description: "Data, export, and delete options",
    path: "/settings",
  },
];

const toolItems = [
  {
    icon: Wine,
    label: "Alcohol Tracker",
    description: "Log drinks with a clear safety disclaimer",
    path: "/tools/alcohol-tracker",
  },
];

const appItems = [
  {
    icon: Settings,
    label: "App Settings",
    description: "Theme, language, and accessibility",
    path: "/settings",
  },
  {
    icon: Star,
    label: "Rate Us",
    description: "Share feedback in the app store",
    path: "/settings",
  },
  {
    icon: HelpCircle,
    label: "Help & Support",
    description: "FAQ, contact, and feedback",
    path: "/settings",
  },
];

function triggerHaptic() {
  if (Capacitor.isNativePlatform()) {
    Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
  }
}

export default function MorePage() {
  const navigate = useNavigate();
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  const handleRowPress = (path: string) => {
    triggerHaptic();
    navigate(path);
  };

  const handleSignOutRequest = () => {
    triggerHaptic();
    setShowSignOutConfirm(true);
  };

  const handleConfirmSignOut = () => {
    localStorage.removeItem("lifeflow_onboarded");
    setShowSignOutConfirm(false);
    navigate("/welcome");
  };

  const handleCancelSignOut = () => {
    setShowSignOutConfirm(false);
  };

  return (
    <MobileLayout className="bg-gradient-to-b from-[#2A123D] to-[#0B0F1A]">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white tracking-[-0.03em]">More</h1>
            <p className="text-[11px] text-[#8B87A6]">Account, privacy, tools, and support</p>
          </div>
        </div>
      </motion.header>

      <MobileContent className="space-y-6 pb-8">
        {/* Profile Summary */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => handleRowPress("/settings")}
          className="w-full flex items-center gap-4 rounded-3xl px-4 py-4 bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] active:scale-[0.98] transition-transform"
        >
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center text-lg font-semibold text-white">
            {/* In a real build, swap this for user initial/avatar */}
            <User className="w-6 h-6" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-[15px] font-semibold text-white">Your Profile</p>
            <p className="text-xs text-[#B8B3D6]">View and edit your personal details</p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8B87A6]" />
        </motion.button>

        {/* Account Section */}
        <section className="space-y-2">
          <p className="text-[11px] font-medium text-[#8B87A6] px-1">Account</p>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            {accountItems.map((item, index) => {
              const Icon = item.icon;
              const isLast = index === accountItems.length - 1;
              return (
                <motion.button
                  key={item.label}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRowPress(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 ${
                    !isLast ? "border-b border-[rgba(255,255,255,0.06)]" : ""
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-[rgba(255,255,255,0.08)] flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#B8B3D6]" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-white">{item.label}</p>
                    <p className="text-[11px] text-[#8B87A6]">{item.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8B87A6]" />
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Tools Section */}
        <section className="space-y-2">
          <p className="text-[11px] font-medium text-[#8B87A6] px-1">Tools</p>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            {toolItems.map((item, index) => {
              const Icon = item.icon;
              const isLast = index === toolItems.length - 1;
              return (
                <motion.button
                  key={item.label}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRowPress(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 ${
                    !isLast ? "border-b border-[rgba(255,255,255,0.06)]" : ""
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-[rgba(255,255,255,0.08)] flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#B8B3D6]" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-white">{item.label}</p>
                    <p className="text-[11px] text-[#8B87A6]">{item.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8B87A6]" />
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* App Section */}
        <section className="space-y-2">
          <p className="text-[11px] font-medium text-[#8B87A6] px-1">App</p>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            {appItems.map((item, index) => {
              const Icon = item.icon;
              const isLast = index === appItems.length - 1;
              return (
                <motion.button
                  key={item.label}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRowPress(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 ${
                    !isLast ? "border-b border-[rgba(255,255,255,0.06)]" : ""
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-[rgba(255,255,255,0.08)] flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#B8B3D6]" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-white">{item.label}</p>
                    <p className="text-[11px] text-[#8B87A6]">{item.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8B87A6]" />
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Legal & reassurance copy */}
        <div className="px-1 space-y-1 pt-2">
          <p className="text-[11px] text-[#8B87A6]">
            We never sell your data. You are always in control.
          </p>
          <p className="text-[11px] text-[#8B87A6]">
            Manage exports, deletion, and privacy preferences in the Privacy section.
          </p>
        </div>

        {/* Sign Out */}
        <div className="pt-2">
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            onClick={handleSignOutRequest}
            whileTap={{ scale: 0.97 }}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-gradient-to-r from-red-500/90 to-red-600/90 text-white text-sm font-semibold shadow-lg shadow-red-900/40"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </motion.button>
        </div>

        <div className="h-20" />
      </MobileContent>

      <BottomNav />

      {/* Sign-out confirmation modal */}
      <AnimatePresence>
        {showSignOutConfirm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="mx-6 rounded-2xl bg-[rgba(12,12,20,0.98)] border border-[rgba(255,255,255,0.12)] p-5 space-y-4"
            >
              <div>
                <h2 className="text-[15px] font-semibold text-white mb-1">Sign out?</h2>
                <p className="text-[13px] text-[#B8B3D6]">
                  You can always sign back in later. Your habits and data will stay linked to your account.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleCancelSignOut}
                  className="w-full py-2.5 rounded-full bg-[rgba(255,255,255,0.08)] text-[13px] font-medium text-white active:scale-[0.98] transition-transform"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSignOut}
                  className="w-full py-2.5 rounded-full bg-transparent border border-red-500/70 text-[13px] font-medium text-red-300 active:scale-[0.98] transition-transform"
                >
                  Sign out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileLayout>
  );
}
