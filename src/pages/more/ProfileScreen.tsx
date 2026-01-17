import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, User, Mail, Ruler, Scale, Save, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getUserScopedItem, setUserScopedItem } from "@/lib/userStorage";

export default function ProfileScreen() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    ageRange: "",
    heightValue: "",
    heightUnit: "cm",
    weightValue: "",
    weightUnit: "kg",
    useMetric: true,
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    // Load from Supabase if authenticated (and scoped local storage)
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setProfile(prev => ({ ...prev, email: session.user.email || "" }));

      const savedPrefs = getUserScopedItem("goals360_preferences", session.user.id);
      if (savedPrefs) {
        try {
          const parsed = JSON.parse(savedPrefs);
          setProfile(prev => ({
            ...prev,
            name: parsed.name || "",
            ageRange: parsed.ageRange || "",
            heightValue: parsed.height?.value?.toString() || "",
            heightUnit: parsed.height?.unit || "cm",
            weightValue: parsed.currentWeight?.value?.toString() || "",
            weightUnit: parsed.currentWeight?.unit || "kg",
            useMetric: (parsed.height?.unit || "cm") === "cm",
          }));
        } catch (e) {
          console.error("Failed to parse preferences:", e);
        }
      }
      
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", session.user.id)
        .single();

      if (data) {
        setProfile(prev => ({
          ...prev,
          heightValue: data.height_value?.toString() || "",
          heightUnit: data.height_unit || "cm",
          weightValue: data.current_weight_value?.toString() || "",
          weightUnit: data.current_weight_unit || "kg",
          useMetric: (data.height_unit || "cm") === "cm",
        }));
      }
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    
    // Save to Supabase if authenticated
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const savedPrefs = getUserScopedItem("goals360_preferences", session.user.id);
      const parsed = savedPrefs ? JSON.parse(savedPrefs) : {};
      const updated = {
        ...parsed,
        name: profile.name,
        ageRange: profile.ageRange,
        height: {
          value: parseFloat(profile.heightValue) || null,
          unit: profile.heightUnit,
        },
        currentWeight: {
          value: parseFloat(profile.weightValue) || null,
          unit: profile.weightUnit,
        },
      };
      setUserScopedItem("goals360_preferences", session.user.id, JSON.stringify(updated));

      await supabase
        .from("profiles")
        .update({
          height_value: parseFloat(profile.heightValue) || null,
          height_unit: profile.heightUnit,
          current_weight_value: parseFloat(profile.weightValue) || null,
          current_weight_unit: profile.weightUnit,
        })
        .eq("user_id", session.user.id);
    }

    setIsLoading(false);
    toast.success("Profile updated");
  };

  const toggleUnit = () => {
    setProfile(prev => ({
      ...prev,
      useMetric: !prev.useMetric,
      heightUnit: !prev.useMetric ? "cm" : "ft",
      weightUnit: !prev.useMetric ? "kg" : "lbs",
    }));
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
        <h1 className="text-xl font-semibold text-foreground">Profile</h1>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        {/* Helper text */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-4 rounded-2xl bg-[rgba(109,93,246,0.1)] border border-[rgba(109,93,246,0.2)]"
        >
          <Info className="w-5 h-5 text-[#6D5DF6] flex-shrink-0 mt-0.5" />
          <p className="text-sm text-[#B8B3D6]">
            We use this information only to personalize insights. Your data is always in your control.
          </p>
        </motion.div>

        {/* Avatar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center"
        >
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#6D5DF6] to-[#4F8BFF] flex items-center justify-center">
            <User className="w-12 h-12 text-white" />
          </div>
        </motion.div>

        {/* Form fields */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-4"
        >
          {/* Name */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#B8B3D6]">Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B87A6]" />
              <Input
                value={profile.name}
                onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Your name"
                className="pl-12 h-14 bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground placeholder:text-[#8B87A6] rounded-2xl"
              />
            </div>
          </div>

          {/* Email (read-only) */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#B8B3D6]">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B87A6]" />
              <Input
                value={profile.email}
                readOnly
                placeholder="Not signed in"
                className="pl-12 h-14 bg-[rgba(255,255,255,0.04)] border-[rgba(255,255,255,0.06)] text-[#8B87A6] rounded-2xl cursor-not-allowed"
              />
            </div>
            <p className="text-xs text-[#8B87A6]">Email cannot be changed here</p>
          </div>

          {/* Age Range */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#B8B3D6]">Age Range</label>
            <div className="grid grid-cols-4 gap-2">
              {["18-24", "25-34", "35-44", "45+"].map((range) => (
                <button
                  key={range}
                  onClick={() => setProfile(prev => ({ ...prev, ageRange: range }))}
                  className={`py-3 rounded-xl text-sm font-medium transition-all ${
                    profile.ageRange === range
                      ? "bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] text-white"
                      : "bg-[rgba(255,255,255,0.06)] text-[#B8B3D6] border border-[rgba(255,255,255,0.08)]"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          {/* Unit toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)]">
            <span className="text-sm font-medium text-foreground">Use Metric Units</span>
            <Switch checked={profile.useMetric} onCheckedChange={toggleUnit} />
          </div>

          {/* Height */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#B8B3D6]">Height (optional)</label>
            <div className="relative">
              <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B87A6]" />
              <Input
                type="number"
                value={profile.heightValue}
                onChange={(e) => setProfile(prev => ({ ...prev, heightValue: e.target.value }))}
                placeholder={profile.useMetric ? "175" : "5.9"}
                className="pl-12 pr-16 h-14 bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground placeholder:text-[#8B87A6] rounded-2xl"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#8B87A6]">
                {profile.heightUnit}
              </span>
            </div>
          </div>

          {/* Weight */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#B8B3D6]">Weight (optional)</label>
            <div className="relative">
              <Scale className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B87A6]" />
              <Input
                type="number"
                value={profile.weightValue}
                onChange={(e) => setProfile(prev => ({ ...prev, weightValue: e.target.value }))}
                placeholder={profile.useMetric ? "70" : "154"}
                className="pl-12 pr-16 h-14 bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.08)] text-foreground placeholder:text-[#8B87A6] rounded-2xl"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#8B87A6]">
                {profile.weightUnit}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Save button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Button
            onClick={handleSave}
            disabled={isLoading}
            className="w-full h-14 rounded-2xl bg-gradient-to-r from-[#6D5DF6] to-[#4F8BFF] text-white font-semibold text-base"
          >
            <Save className="w-5 h-5 mr-2" />
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </motion.div>

        <div className="h-8" />
      </MobileContent>
    </MobileLayout>
  );
}
