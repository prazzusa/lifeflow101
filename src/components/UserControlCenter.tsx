import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Leaf,
  PawPrint,
  X,
  Sparkles,
  Compass,
  Palette,
  Sliders,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

interface UserControlCenterProps {
  isOpen: boolean;
  onClose: () => void;
  profile: {
    personaOverride: string | null;
    themeMode: string | null;
    accentColor: string | null;
    aiTone: string | null;
    focusModeEnabled: boolean;
    healthIntegrationEnabled: boolean;
    nutritionIntegrationEnabled: boolean;
  };
}

const personas = [
  "balanced",
  "fitness-focused",
  "professional-driven",
  "wellness-seeker",
  "holistic-achiever",
  "getting-started",
];

export function UserControlCenter({ isOpen, onClose, profile }: UserControlCenterProps) {
  const navigate = useNavigate();
  const [pet, setPet] = useState<{ id: string; pet_type: string; health: number } | null>(null);
  const [reflection, setReflection] = useState("");
  const [settings, setSettings] = useState(profile);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [locationValue, setLocationValue] = useState<{ lat?: number; lon?: number }>({});

  useEffect(() => {
    setSettings(profile);
  }, [profile]);

  useEffect(() => {
    if (!isOpen) return;
    const loadPet = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("virtual_pets")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (data) {
        setPet({ id: data.id, pet_type: data.pet_type, health: data.health });
      } else {
        const { data: created } = await supabase
          .from("virtual_pets")
          .insert({ user_id: user.id, pet_type: "plant" })
          .select()
          .single();
        if (created) {
          setPet({ id: created.id, pet_type: created.pet_type, health: created.health });
        }
      }
    };
    loadPet();
  }, [isOpen]);

  useEffect(() => {
    const loadLocation = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("location_enabled, location")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        setLocationEnabled(data.location_enabled ?? false);
        const loc = data.location as { lat?: number; lon?: number } | null;
        setLocationValue(loc || {});
      }
    };
    if (isOpen) loadLocation();
  }, [isOpen]);

  const updateProfile = async (patch: Record<string, any>) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("profiles").update(patch as any).eq("user_id", user.id);
    setSettings((prev) => ({ ...prev, ...patch }));
    localStorage.setItem("goals360_profile_prefs", JSON.stringify({ ...settings, ...patch }));
  };

  const handlePetCare = async () => {
    if (!pet) return;
    const nextHealth = Math.min(100, pet.health + 5);
    await supabase
      .from("virtual_pets")
      .update({ health: nextHealth, last_updated: new Date().toISOString() })
      .eq("id", pet.id);
    setPet({ ...pet, health: nextHealth });
  };

  const handleSaveReflection = async () => {
    if (!reflection.trim()) return;
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) {
      console.error("Error fetching user:", userError);
      return;
    }
    if (!user) {
      console.warn("No active session; reflection not saved.");
      return;
    }

    const { error } = await supabase.from("reflections").insert({
      user_id: user.id,
      content: reflection.trim(),
      reflection_date: new Date().toISOString().split("T")[0],
    });

    if (error) {
      console.error("Error saving reflection:", error);
      return;
    }

    setReflection("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            className="absolute right-0 top-0 h-full w-full max-w-md bg-[#0F1219] border-l border-white/10 p-5 overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Control Center</h2>
              <button onClick={onClose} className="text-white/60">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">Virtual Pet</p>
                  <p className="text-xs text-white/60">Keep your companion thriving</p>
                </div>
                <div className="text-2xl">
                  {pet?.pet_type === "animal" ? <PawPrint /> : <Leaf />}
                </div>
              </div>
              <div className="mt-3">
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full"
                    style={{ width: `${pet?.health ?? 70}%` }}
                  />
                </div>
                <button
                  onClick={handlePetCare}
                  className="mt-3 w-full rounded-xl bg-emerald-500/20 text-emerald-200 text-xs font-semibold py-2"
                >
                  Feed / Water
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-4 mb-4">
              <div className="flex items-center gap-2 mb-2 text-white">
                <Compass className="w-4 h-4 text-amber-300" />
                <p className="text-sm font-semibold">Memory Lane</p>
              </div>
              <button
                onClick={() => navigate("/more/memory-lane")}
                className="text-xs text-white/60 underline"
              >
                Open timeline →
              </button>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-4 mb-4">
              <div className="flex items-center gap-2 mb-3 text-white">
                <Palette className="w-4 h-4 text-indigo-300" />
                <p className="text-sm font-semibold">Personalization</p>
              </div>
              <label className="text-xs text-white/60">Persona</label>
              <select
                value={settings.personaOverride || ""}
                onChange={(e) => updateProfile({ persona_override: e.target.value || null })}
                className="w-full mt-1 mb-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs p-2"
              >
                <option value="">Auto-detect</option>
                {personas.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              <label className="text-xs text-white/60">Theme</label>
              <select
                value={settings.themeMode || ""}
                onChange={(e) => updateProfile({ theme_mode: e.target.value || null })}
                className="w-full mt-1 mb-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs p-2"
              >
                <option value="">System</option>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>

              <label className="text-xs text-white/60">Accent Color</label>
              <input
                value={settings.accentColor || ""}
                onChange={(e) => updateProfile({ accent_color: e.target.value })}
                placeholder="#6D5DF6"
                className="w-full mt-1 mb-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs p-2"
              />

              <label className="text-xs text-white/60">AI Tone</label>
              <select
                value={settings.aiTone || ""}
                onChange={(e) => updateProfile({ ai_tone: e.target.value || null })}
                className="w-full mt-1 rounded-xl bg-white/5 border border-white/10 text-white text-xs p-2"
              >
                <option value="">Default</option>
                <option value="coach">Coach</option>
                <option value="gentle">Gentle</option>
                <option value="direct">Direct</option>
              </select>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-4 mb-4">
              <div className="flex items-center gap-2 mb-3 text-white">
                <Sparkles className="w-4 h-4 text-pink-300" />
                <p className="text-sm font-semibold">Quick Reflection</p>
              </div>
              <textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="One sentence of gratitude..."
                rows={2}
                className="w-full rounded-xl bg-white/5 border border-white/10 text-white text-xs p-2"
              />
              <button
                onClick={handleSaveReflection}
                className="mt-2 w-full rounded-xl bg-pink-500/20 text-pink-200 text-xs font-semibold py-2"
              >
                Save reflection
              </button>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 mb-3 text-white">
                <Sliders className="w-4 h-4 text-cyan-300" />
                <p className="text-sm font-semibold">Integrations & Focus</p>
              </div>
              <div className="flex items-center justify-between text-xs text-white/70 mb-2">
                Health integration
                <input
                  type="checkbox"
                  checked={settings.healthIntegrationEnabled}
                  onChange={(e) => updateProfile({ health_integration_enabled: e.target.checked })}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-white/70 mb-2">
                Nutrition integration
                <input
                  type="checkbox"
                  checked={settings.nutritionIntegrationEnabled}
                  onChange={(e) => updateProfile({ nutrition_integration_enabled: e.target.checked })}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-white/70 mb-2">
                Location alerts
                <input
                  type="checkbox"
                  checked={locationEnabled}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setLocationEnabled(next);
                    updateProfile({ location_enabled: next, location: locationValue });
                  }}
                />
              </div>
              {locationEnabled && (
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    value={locationValue.lat ?? ""}
                    onChange={(e) =>
                      setLocationValue((prev) => ({
                        ...prev,
                        lat: Number(e.target.value),
                      }))
                    }
                    placeholder="Lat"
                    className="rounded-xl bg-white/5 border border-white/10 text-white text-xs p-2"
                  />
                  <input
                    value={locationValue.lon ?? ""}
                    onChange={(e) =>
                      setLocationValue((prev) => ({
                        ...prev,
                        lon: Number(e.target.value),
                      }))
                    }
                    placeholder="Lon"
                    className="rounded-xl bg-white/5 border border-white/10 text-white text-xs p-2"
                  />
                  <button
                    onClick={() => updateProfile({ location: locationValue })}
                    className="col-span-2 text-xs text-white/60 underline"
                  >
                    Save location
                  </button>
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-white/70">
                Focus mode
                <input
                  type="checkbox"
                  checked={settings.focusModeEnabled}
                  onChange={(e) => updateProfile({ focus_mode_enabled: e.target.checked })}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
