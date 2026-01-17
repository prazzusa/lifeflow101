import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Bell, Moon, Dumbbell, Brain, Lightbulb, Clock, Volume2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getUserScopedItem, setUserScopedItem } from "@/lib/userStorage";

interface NotificationSettings {
  habitReminders: boolean;
  workoutReminders: boolean;
  reflectionNudges: boolean;
  discoverTips: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  intensity: "gentle" | "normal";
}

const defaultSettings: NotificationSettings = {
  habitReminders: true,
  workoutReminders: true,
  reflectionNudges: true,
  discoverTips: true,
  quietHoursEnabled: false,
  quietHoursStart: "22:00",
  quietHoursEnd: "08:00",
  intensity: "gentle",
};

export default function NotificationsScreen() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const loadUserSettings = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);
      const saved = getUserScopedItem("goals360_notifications", user.id);
      if (saved) {
        setSettings({ ...defaultSettings, ...JSON.parse(saved) });
      }
    };

    loadUserSettings();
  }, []);

  const updateSetting = <K extends keyof NotificationSettings>(
    key: K,
    value: NotificationSettings[K]
  ) => {
    if (!userId) {
      toast.error("Please sign in to update settings.");
      return;
    }
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    setUserScopedItem("goals360_notifications", userId, JSON.stringify(updated));
    toast.success("Settings updated");
  };

  const notificationToggles = [
    {
      key: "habitReminders" as const,
      icon: Bell,
      label: "Habit Reminders",
      description: "Get reminded to complete your daily habits",
    },
    {
      key: "workoutReminders" as const,
      icon: Dumbbell,
      label: "Workout Reminders",
      description: "Stay on track with your fitness goals",
    },
    {
      key: "reflectionNudges" as const,
      icon: Brain,
      label: "Reflection Nudges",
      description: "Gentle prompts for daily reflection",
    },
    {
      key: "discoverTips" as const,
      icon: Lightbulb,
      label: "Glow Tips",
      description: "New tips and insights for you",
    },
  ];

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
        <h1 className="text-xl font-semibold text-foreground">Notifications</h1>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Notification toggles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden"
        >
          {notificationToggles.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.key}
                className={`flex items-center gap-4 p-4 ${
                  index < notificationToggles.length - 1 ? "border-b border-[rgba(255,255,255,0.08)]" : ""
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-[rgba(109,93,246,0.2)] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#6D5DF6]" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-[#8B87A6]">{item.description}</p>
                </div>
                <Switch
                  checked={settings[item.key]}
                  onCheckedChange={(checked) => updateSetting(item.key, checked)}
                />
              </div>
            );
          })}
        </motion.div>

        {/* Quiet Hours */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Quiet Hours</h3>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            <div className="flex items-center gap-4 p-4 border-b border-[rgba(255,255,255,0.08)]">
              <div className="w-10 h-10 rounded-xl bg-[rgba(109,93,246,0.2)] flex items-center justify-center">
                <Moon className="w-5 h-5 text-[#6D5DF6]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Enable Quiet Hours</p>
                <p className="text-xs text-[#8B87A6]">Silence notifications during set times</p>
              </div>
              <Switch
                checked={settings.quietHoursEnabled}
                onCheckedChange={(checked) => updateSetting("quietHoursEnabled", checked)}
              />
            </div>
            
            {settings.quietHoursEnabled && (
              <div className="p-4 flex items-center gap-4">
                <Clock className="w-5 h-5 text-[#8B87A6]" />
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="time"
                    value={settings.quietHoursStart}
                    onChange={(e) => updateSetting("quietHoursStart", e.target.value)}
                    className="flex-1 bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] rounded-xl px-3 py-2 text-sm text-foreground"
                  />
                  <span className="text-[#8B87A6]">to</span>
                  <input
                    type="time"
                    value={settings.quietHoursEnd}
                    onChange={(e) => updateSetting("quietHoursEnd", e.target.value)}
                    className="flex-1 bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] rounded-xl px-3 py-2 text-sm text-foreground"
                  />
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Notification Intensity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Notification Intensity</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: "gentle", label: "Gentle", description: "Quiet, less frequent" },
              { value: "normal", label: "Normal", description: "Standard notifications" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => updateSetting("intensity", option.value as "gentle" | "normal")}
                className={`p-4 rounded-2xl text-left transition-all ${
                  settings.intensity === option.value
                    ? "bg-gradient-to-br from-[#6D5DF6]/20 to-[#4F8BFF]/20 border-2 border-[#6D5DF6]"
                    : "bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)]"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Volume2 className={`w-4 h-4 ${settings.intensity === option.value ? "text-[#6D5DF6]" : "text-[#8B87A6]"}`} />
                  <span className={`text-sm font-medium ${settings.intensity === option.value ? "text-foreground" : "text-[#B8B3D6]"}`}>
                    {option.label}
                  </span>
                </div>
                <p className="text-xs text-[#8B87A6]">{option.description}</p>
              </button>
            ))}
          </div>
        </motion.div>

        <div className="h-8" />
      </MobileContent>
    </MobileLayout>
  );
}
