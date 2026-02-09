import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowLeft, Check, Activity, Droplets, Percent, Dumbbell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { toast } from "sonner";

interface InBodyField {
  key: "weight" | "smm" | "pbf" | "ecw";
  label: string;
  unit: string;
  icon: React.ElementType;
  color: string;
  step: number;
  min: number;
  max: number;
  description: string;
}

const fields: InBodyField[] = [
  { key: "weight", label: "Weight", unit: "kg", icon: Activity, color: "from-cyan-500 to-blue-500", step: 0.1, min: 20, max: 300, description: "Total body weight" },
  { key: "smm", label: "SMM", unit: "kg", icon: Dumbbell, color: "from-emerald-500 to-teal-500", step: 0.1, min: 5, max: 80, description: "Skeletal Muscle Mass" },
  { key: "pbf", label: "PBF", unit: "%", icon: Percent, color: "from-amber-500 to-orange-500", step: 0.1, min: 1, max: 60, description: "Percent Body Fat" },
  { key: "ecw", label: "ECW", unit: "ratio", icon: Droplets, color: "from-violet-500 to-purple-500", step: 0.001, min: 0.300, max: 0.500, description: "Extracellular Water Ratio" },
];

export default function LogWeightPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ weight: 70, smm: 30, pbf: 20, ecw: 0.380 });
  const [lastValues, setLastValues] = useState<{ weight: number | null; smm: number | null; pbf: number | null; ecw: number | null }>({ weight: null, smm: null, pbf: null, ecw: null });
  const [unit, setUnit] = useState<"kg" | "lbs">("kg");
  const [showSuccess, setShowSuccess] = useState(false);
  const [note, setNote] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setIsLoading(false); return; }

      const { data: profile } = await supabase
        .from("profiles")
        .select("current_weight_value, current_weight_unit, current_smm, current_pbf, current_ecw")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile) {
        setValues(prev => ({
          weight: profile.current_weight_value ?? prev.weight,
          smm: (profile as any).current_smm ?? prev.smm,
          pbf: (profile as any).current_pbf ?? prev.pbf,
          ecw: (profile as any).current_ecw ?? prev.ecw,
        }));
        if (profile.current_weight_unit) setUnit(profile.current_weight_unit as "kg" | "lbs");
      }

      const { data: logs } = await supabase
        .from("weight_logs")
        .select("weight_value, weight_unit, smm, pbf, ecw")
        .eq("user_id", user.id)
        .order("log_date", { ascending: false })
        .limit(1);

      if (logs && logs.length > 0) {
        setLastValues({
          weight: logs[0].weight_value,
          smm: (logs[0] as any).smm,
          pbf: (logs[0] as any).pbf,
          ecw: (logs[0] as any).ecw,
        });
        if (logs[0].weight_unit) setUnit(logs[0].weight_unit as "kg" | "lbs");
      }

      setIsLoading(false);
    };
    loadData();
  }, []);

  const adjust = (key: keyof typeof values, delta: number, min: number, max: number) => {
    setValues(prev => ({
      ...prev,
      [key]: Math.max(min, Math.min(max, parseFloat((prev[key] + delta).toFixed(3)))),
    }));
  };

  const getDiff = (key: keyof typeof values) => {
    const last = lastValues[key];
    if (last == null) return null;
    return parseFloat((values[key] - last).toFixed(3));
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { toast.error("Please sign in"); setIsSaving(false); return; }

      const { error } = await supabase.from("weight_logs").insert({
        user_id: user.id,
        weight_value: values.weight,
        weight_unit: unit,
        smm: values.smm,
        pbf: values.pbf,
        ecw: values.ecw,
        log_date: format(new Date(), "yyyy-MM-dd"),
        notes: note.trim() || null,
      } as any);

      if (error) throw error;

      await supabase
        .from("profiles")
        .update({
          current_weight_value: values.weight,
          current_weight_unit: unit,
          current_smm: values.smm,
          current_pbf: values.pbf,
          current_ecw: values.ecw,
        } as any)
        .eq("user_id", user.id);

      setShowSuccess(true);
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.error("Error saving InBody result:", error);
      toast.error("Failed to save. Please try again.");
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <MobileLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      {/* Header */}
      <div className="px-6 pt-4 pb-4 flex items-center gap-4 relative">
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-cyan-500/10 to-transparent pointer-events-none" />
        <motion.button
          onClick={() => navigate(-1)}
          whileTap={{ scale: 0.95 }}
          className="w-11 h-11 rounded-full bg-muted/50 border border-border/50 flex items-center justify-center backdrop-blur-sm z-10"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </motion.button>
        <div className="z-10">
          <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            InBody Result
          </h1>
          <p className="text-xs text-muted-foreground">Body composition analysis</p>
        </div>
      </div>

      <MobileContent className="space-y-4 pb-8">
        {/* InBody Metric Cards */}
        {fields.map((field, i) => {
          const diff = getDiff(field.key);
          const displayStep = field.key === "ecw" ? 0.001 : 0.5;
          const decimals = field.key === "ecw" ? 3 : 1;
          const displayUnit = field.key === "weight" ? unit : field.unit;

          return (
            <motion.div
              key={field.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-gradient-to-br from-card/90 to-muted/30 rounded-2xl p-4 border border-border/30"
            >
              {/* Label Row */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${field.color} flex items-center justify-center`}>
                    <field.icon className="w-4.5 h-4.5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{field.label}</p>
                    <p className="text-[10px] text-muted-foreground">{field.description}</p>
                  </div>
                </div>
                {diff !== null && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    field.key === "smm"
                      ? diff > 0 ? "bg-emerald-500/20 text-emerald-400" : diff < 0 ? "bg-rose-500/20 text-rose-400" : "bg-muted text-muted-foreground"
                      : field.key === "pbf" || field.key === "ecw"
                      ? diff < 0 ? "bg-emerald-500/20 text-emerald-400" : diff > 0 ? "bg-rose-500/20 text-rose-400" : "bg-muted text-muted-foreground"
                      : diff < 0 ? "bg-emerald-500/20 text-emerald-400" : diff > 0 ? "bg-amber-500/20 text-amber-400" : "bg-muted text-muted-foreground"
                  }`}>
                    {diff > 0 ? "+" : ""}{diff.toFixed(decimals)}
                  </span>
                )}
              </div>

              {/* Value Stepper */}
              <div className="flex items-center justify-center gap-5">
                <motion.button
                  onClick={() => adjust(field.key, -displayStep, field.min, field.max)}
                  whileTap={{ scale: 0.9 }}
                  className="w-12 h-12 rounded-full bg-muted/60 border border-border/50 flex items-center justify-center text-xl font-bold text-foreground active:bg-muted"
                >
                  −
                </motion.button>
                <div className="text-center min-w-[100px]">
                  <motion.div
                    key={values[field.key]}
                    initial={{ scale: 1.05 }}
                    animate={{ scale: 1 }}
                    className={`text-3xl font-bold bg-gradient-to-r ${field.color} bg-clip-text text-transparent`}
                  >
                    {values[field.key].toFixed(decimals)}
                  </motion.div>
                  <p className="text-xs text-muted-foreground mt-0.5">{displayUnit}</p>
                </div>
                <motion.button
                  onClick={() => adjust(field.key, displayStep, field.min, field.max)}
                  whileTap={{ scale: 0.9 }}
                  className="w-12 h-12 rounded-full bg-muted/60 border border-border/50 flex items-center justify-center text-xl font-bold text-foreground active:bg-muted"
                >
                  +
                </motion.button>
              </div>

              {/* Unit toggle for weight only */}
              {field.key === "weight" && (
                <div className="flex justify-center gap-2 mt-3">
                  {(["kg", "lbs"] as const).map((u) => (
                    <motion.button
                      key={u}
                      onClick={() => setUnit(u)}
                      whileTap={{ scale: 0.95 }}
                      className={`px-5 py-1.5 rounded-full text-xs font-medium transition-all ${
                        unit === u
                          ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                          : "bg-muted/50 text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {u}
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <label className="text-sm font-semibold text-foreground mb-2 block">Note (optional)</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Any observations from your InBody scan?"
            rows={2}
            className="w-full px-4 py-3 rounded-2xl bg-muted/50 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all resize-none text-sm"
          />
        </motion.div>

        {/* Save Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onClick={handleSave}
          disabled={isSaving}
          whileTap={{ scale: 0.98 }}
          className="w-full py-4 rounded-2xl text-base font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/20 disabled:opacity-50"
        >
          <Activity className="w-5 h-5" />
          {isSaving ? "Saving..." : "Save InBody Result"}
        </motion.button>

        <div className="h-4" />
      </MobileContent>

      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-cyan-500/20 border border-cyan-500/50 rounded-3xl p-8 flex flex-col items-center gap-4 mx-6"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                <Check className="w-8 h-8 text-white" />
              </div>
              <p className="text-lg font-semibold text-foreground">InBody Result Saved!</p>
              <p className="text-sm text-muted-foreground text-center">Your body composition has been recorded.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileLayout>
  );
}
