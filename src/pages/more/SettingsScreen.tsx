import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  ChevronLeft, Palette, Globe, Accessibility, Type, 
  Contrast, Home, Vibrate, Volume2, HeartPulse
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Capacitor } from "@capacitor/core";
import { requestPermissions } from "@/services/health";

interface AppSettings {
  theme: "dark" | "system";
  language: string;
  textSize: "small" | "medium" | "large";
  highContrast: boolean;
  defaultTab: string;
  haptics: boolean;
  sounds: boolean;
  healthIntegrations: boolean;
  appleHealthConnected: boolean;
}

const defaultSettings: AppSettings = {
  theme: "dark",
  language: "en",
  textSize: "medium",
  highContrast: false,
  defaultTab: "today",
  haptics: true,
  sounds: true,
  healthIntegrations: true,
  appleHealthConnected: false,
};

export default function SettingsScreen() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isHealthKitLoading, setIsHealthKitLoading] = useState(false);
  const isIOS = Capacitor.getPlatform() === "ios";

  useEffect(() => {
    const saved = localStorage.getItem("goals360_settings");
    if (saved) {
      setSettings({ ...defaultSettings, ...JSON.parse(saved) });
    }
  }, []);

  const updateSetting = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    localStorage.setItem("goals360_settings", JSON.stringify(updated));
    toast.success("Settings updated");
  };

  const handleAppleHealthToggle = async (checked: boolean) => {
    if (!checked) {
      updateSetting("appleHealthConnected", false);
      return;
    }

    if (!isIOS) {
      toast.error("Apple Health is available on iOS only.");
      updateSetting("appleHealthConnected", false);
      return;
    }

    try {
      setIsHealthKitLoading(true);
      const result = await requestPermissions();
      if (!result.supported) {
        toast.error("Apple Health is not available on this device.");
        updateSetting("appleHealthConnected", false);
        return;
      }
      if (!result.granted) {
        toast.error("Apple Health permissions were not granted.");
        updateSetting("appleHealthConnected", false);
        return;
      }
      updateSetting("appleHealthConnected", true);
      toast.success("Apple Health connected.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to connect Apple Health.";
      toast.error(message);
      updateSetting("appleHealthConnected", false);
    } finally {
      setIsHealthKitLoading(false);
    }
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
        <h1 className="text-xl font-semibold text-foreground">Settings</h1>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Theme */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Appearance</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: "dark", label: "Dark", icon: Palette },
              { value: "system", label: "System", icon: Palette },
            ].map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  onClick={() => updateSetting("theme", option.value as "dark" | "system")}
                  className={`p-4 rounded-2xl text-center transition-all ${
                    settings.theme === option.value
                      ? "bg-gradient-to-br from-[#6D5DF6]/20 to-[#4F8BFF]/20 border-2 border-[#6D5DF6]"
                      : "bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)]"
                  }`}
                >
                  <Icon className={`w-6 h-6 mx-auto mb-2 ${settings.theme === option.value ? "text-[#6D5DF6]" : "text-[#8B87A6]"}`} />
                  <span className={`text-sm font-medium ${settings.theme === option.value ? "text-foreground" : "text-[#B8B3D6]"}`}>
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Language */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Language</h3>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] p-4">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-[#8B87A6]" />
              <select
                value={settings.language}
                onChange={(e) => updateSetting("language", e.target.value)}
                className="flex-1 bg-transparent text-foreground text-sm focus:outline-none"
              >
                <option value="en" className="bg-[#1A1F2E]">English</option>
                <option value="es" className="bg-[#1A1F2E]">Español</option>
                <option value="fr" className="bg-[#1A1F2E]">Français</option>
                <option value="de" className="bg-[#1A1F2E]">Deutsch</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Accessibility */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Accessibility</h3>
          
          {/* Text size */}
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] p-4">
            <div className="flex items-center gap-3 mb-3">
              <Type className="w-5 h-5 text-[#8B87A6]" />
              <span className="text-sm text-foreground">Text Size</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {["small", "medium", "large"].map((size) => (
                <button
                  key={size}
                  onClick={() => updateSetting("textSize", size as AppSettings["textSize"])}
                  className={`py-2 px-3 rounded-xl text-sm capitalize transition-all ${
                    settings.textSize === size
                      ? "bg-[#6D5DF6] text-white"
                      : "bg-[rgba(255,255,255,0.06)] text-[#B8B3D6]"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* High contrast */}
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            <div className="flex items-center gap-4 p-4">
              <Contrast className="w-5 h-5 text-[#8B87A6]" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">High Contrast</p>
                <p className="text-xs text-[#8B87A6]">Increase color contrast for visibility</p>
              </div>
              <Switch
                checked={settings.highContrast}
                onCheckedChange={(checked) => updateSetting("highContrast", checked)}
              />
            </div>
          </div>
        </motion.div>

        {/* Default tab */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Default Landing Tab</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: "today", label: "Today" },
              { value: "insights", label: "Insights" },
              { value: "discover", label: "Glow" },
              { value: "more", label: "More" },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => updateSetting("defaultTab", tab.value)}
                className={`p-3 rounded-xl text-sm font-medium transition-all ${
                  settings.defaultTab === tab.value
                    ? "bg-[#6D5DF6] text-white"
                    : "bg-[rgba(255,255,255,0.06)] text-[#B8B3D6] border border-[rgba(255,255,255,0.08)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Haptics & Sound */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Feedback</h3>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            <div className="flex items-center gap-4 p-4 border-b border-[rgba(255,255,255,0.08)]">
              <Vibrate className="w-5 h-5 text-[#8B87A6]" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Haptic Feedback</p>
                <p className="text-xs text-[#8B87A6]">Vibration on interactions</p>
              </div>
              <Switch
                checked={settings.haptics}
                onCheckedChange={(checked) => updateSetting("haptics", checked)}
              />
            </div>
            <div className="flex items-center gap-4 p-4">
              <Volume2 className="w-5 h-5 text-[#8B87A6]" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Sound Effects</p>
                <p className="text-xs text-[#8B87A6]">Audio feedback on actions</p>
              </div>
              <Switch
                checked={settings.sounds}
                onCheckedChange={(checked) => updateSetting("sounds", checked)}
              />
            </div>
          </div>
        </motion.div>

        {/* Integrations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="space-y-3"
        >
          <h3 className="text-sm font-medium text-[#B8B3D6] px-1">Integrations</h3>
          <div className="rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)] overflow-hidden">
            <div className="flex items-center gap-4 p-4 border-b border-[rgba(255,255,255,0.08)]">
              <Home className="w-5 h-5 text-[#8B87A6]" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Health Sync</p>
                <p className="text-xs text-[#8B87A6]">Import steps, workouts, and weight</p>
              </div>
              <Switch
                checked={settings.healthIntegrations}
                onCheckedChange={(checked) => updateSetting("healthIntegrations", checked)}
              />
            </div>
            <div className="flex items-center gap-4 p-4 border-b border-[rgba(255,255,255,0.08)]">
              <HeartPulse className="w-5 h-5 text-[#8B87A6]" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Connect Apple Health</p>
                <p className="text-xs text-[#8B87A6]">Sync daily step counts (not for medical use)</p>
              </div>
              <Switch
                checked={settings.appleHealthConnected}
                onCheckedChange={handleAppleHealthToggle}
                disabled={!isIOS || isHealthKitLoading}
              />
            </div>
            <div className="px-4 py-3 text-xs text-[#8B87A6] border-b border-[rgba(255,255,255,0.08)]">
              Manage permissions in the Apple Health app. Review our{" "}
              <button
                onClick={() => navigate("/more/privacy-policy")}
                className="underline text-[#B8B3D6] hover:text-foreground"
              >
                privacy policy
              </button>
              .
            </div>
            <button
              onClick={() => navigate("/more/connect-health")}
              className="w-full text-left px-4 py-3 text-sm text-[#B8B3D6] hover:text-foreground"
            >
              Manage connected providers →
            </button>
          </div>
        </motion.div>

        <div className="h-8" />
      </MobileContent>
    </MobileLayout>
  );
}
