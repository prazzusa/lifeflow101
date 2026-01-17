import { useState } from "react";
import { motion } from "framer-motion";
import { 
  ChevronLeft, Shield, Download, Trash2, 
  Database, Eye, Lock, FileText, Heart
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getUserScopedItem, removeUserScopedItem } from "@/lib/userStorage";

export default function PrivacyScreen() {
  const navigate = useNavigate();
  const [isExporting, setIsExporting] = useState(false);

  const dataInfo = [
    {
      icon: Database,
      title: "What we collect",
      description: "Your habits, check-ins, fitness logs, and reflections that you create in the app.",
    },
    {
      icon: Eye,
      title: "Why we collect it",
      description: "To personalize your experience, show progress insights, and help you achieve your goals.",
    },
    {
      icon: Lock,
      title: "How we use it",
      description: "Your data stays on your device and in your secure account. We never share or sell your personal information.",
    },
  ];

  const handleExportData = async () => {
    setIsExporting(true);
    
    const { data: { session } } = await supabase.auth.getSession();
    
  const exportData: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    localStorage: {} as Record<string, unknown>,
    };

    const localData = exportData.localStorage as Record<string, unknown>;
    if (session?.user) {
      const localStorageKeys = [
        "goals360_preferences",
        "goals360_notifications",
        "goals360_habit_progress",
        "goals360_reflections",
        "goals360_weight_logs",
        "goals360_alcohol_logs",
        "goals360_alcohol_gender",
        "goals360_custom_exercises",
      ];

      localStorageKeys.forEach(key => {
        const value = getUserScopedItem(key, session.user.id);
        if (value) {
          localData[key] = JSON.parse(value);
        }
      });
    }

    // Export Supabase data if authenticated
    if (session?.user) {
      const userId = session.user.id;
      
      const [profiles, habits, checkIns, workouts, foodLogs, weightLogs, reflections, reminders] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", userId),
        supabase.from("habits").select("*").eq("user_id", userId),
        supabase.from("check_ins").select("*").eq("user_id", userId),
        supabase.from("workouts").select("*").eq("user_id", userId),
        supabase.from("food_logs").select("*").eq("user_id", userId),
        supabase.from("weight_logs").select("*").eq("user_id", userId),
        supabase.from("reflections").select("*").eq("user_id", userId),
        supabase.from("reminders").select("*").eq("user_id", userId),
      ]);

      if (profiles.data) exportData.profiles = profiles.data;
      if (habits.data) exportData.habits = habits.data;
      if (checkIns.data) exportData.check_ins = checkIns.data;
      if (workouts.data) exportData.workouts = workouts.data;
      if (foodLogs.data) exportData.food_logs = foodLogs.data;
      if (weightLogs.data) exportData.weight_logs = weightLogs.data;
      if (reflections.data) exportData.reflections = reflections.data;
      if (reminders.data) exportData.reminders = reminders.data;
    }

    // Download as JSON
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `goals360-data-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    setIsExporting(false);
    toast.success("Your data has been exported");
  };

  const handleDeleteAccount = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.user) {
      const userId = session.user.id;
      
      // Delete all user data from tables
      await Promise.all([
        supabase.from("profiles").delete().eq("user_id", userId),
        supabase.from("habits").delete().eq("user_id", userId),
        supabase.from("check_ins").delete().eq("user_id", userId),
        supabase.from("workouts").delete().eq("user_id", userId),
        supabase.from("food_logs").delete().eq("user_id", userId),
        supabase.from("weight_logs").delete().eq("user_id", userId),
        supabase.from("reflections").delete().eq("user_id", userId),
        supabase.from("reminders").delete().eq("user_id", userId),
      ]);

      // Sign out
      await supabase.auth.signOut();

      // Clear scoped localStorage for this user
      [
        "goals360_preferences",
        "goals360_notifications",
        "goals360_habit_progress",
        "goals360_reflections",
        "goals360_weight_logs",
        "goals360_alcohol_logs",
        "goals360_alcohol_gender",
        "goals360_custom_exercises",
        "goals360_start_tour",
        "goals360_streak",
        "goals360_onboarded",
        "goals360_reflect_subtitle_index",
      ].forEach((key) => removeUserScopedItem(key, userId));
    }

    toast.success("Account deleted");
    navigate("/welcome");
  };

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
        <h1 className="text-xl font-semibold text-foreground">Privacy</h1>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Trust statements */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-[#6D5DF6]/10 to-[#4F8BFF]/10 border border-[#6D5DF6]/20"
        >
          <Shield className="w-6 h-6 text-[#6D5DF6]" />
          <div>
            <p className="text-sm font-medium text-foreground">We never sell your data</p>
            <p className="text-xs text-[#B8B3D6]">You are always in control</p>
          </div>
        </motion.div>

        {/* Data information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Your Data</h3>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            {dataInfo.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`p-4 ${index < dataInfo.length - 1 ? "border-b border-[rgba(255,255,255,0.08)]" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[rgba(109,93,246,0.2)] flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-[#6D5DF6]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-xs text-[#8B87A6] mt-1">{item.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Data actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Data Controls</h3>
          
          <Button
            onClick={handleExportData}
            disabled={isExporting}
            variant="outline"
            className="w-full h-14 rounded-2xl bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground justify-start gap-3"
          >
            <Download className="w-5 h-5 text-[#6D5DF6]" />
            {isExporting ? "Exporting..." : "Export My Data"}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full h-14 rounded-2xl bg-[rgba(239,68,68,0.1)] border-[rgba(239,68,68,0.2)] text-red-400 justify-start gap-3 hover:bg-[rgba(239,68,68,0.15)]"
              >
                <Trash2 className="w-5 h-5" />
                Delete My Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-[#1A1F2E] border-[rgba(255,255,255,0.08)]">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-foreground">Are you sure?</AlertDialogTitle>
                <AlertDialogDescription className="text-[#8B87A6]">
                  This will permanently delete all your data including habits, check-ins, workouts, and reflections. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  className="bg-gradient-to-r from-red-500/80 to-red-600/80 text-white"
                >
                  Delete Account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </motion.div>

        {/* Legal links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Legal</h3>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            <button 
              onClick={() => navigate("/more/privacy-policy")}
              className="w-full flex items-center gap-4 p-4 border-b border-[rgba(255,255,255,0.08)] hover:bg-[rgba(255,255,255,0.02)] transition-colors"
            >
              <FileText className="w-5 h-5 text-[#8B87A6]" />
              <span className="flex-1 text-left text-sm text-foreground">Privacy Policy</span>
              <ChevronLeft className="w-4 h-4 text-[#8B87A6] rotate-180" />
            </button>
            <button 
              onClick={() => navigate("/more/terms-of-service")}
              className="w-full flex items-center gap-4 p-4 hover:bg-[rgba(255,255,255,0.02)] transition-colors"
            >
              <FileText className="w-5 h-5 text-[#8B87A6]" />
              <span className="flex-1 text-left text-sm text-foreground">Terms of Service</span>
              <ChevronLeft className="w-4 h-4 text-[#8B87A6] rotate-180" />
            </button>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="text-center py-4"
        >
          <p className="text-xs text-[#8B87A6] flex items-center justify-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-400" /> for your privacy
          </p>
        </motion.div>

        <div className="h-8" />
      </MobileContent>
    </MobileLayout>
  );
}
