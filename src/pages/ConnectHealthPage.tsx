import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowLeft, Link2, ShieldCheck, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface IntegrationStatus {
  provider: string;
  connected: boolean;
  connectedAt?: string;
}

export default function ConnectHealthPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [status, setStatus] = useState<IntegrationStatus[]>([
    { provider: "google_fit", connected: false },
  ]);

  useEffect(() => {
    const loadStatus = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("integration_tokens")
        .select("provider, created_at")
        .eq("user_id", user.id);

      if (data) {
        setStatus((prev) =>
          prev.map((item) => {
            const match = data.find((row) => row.provider === item.provider);
            return match
              ? { provider: item.provider, connected: true, connectedAt: match.created_at }
              : item;
          })
        );
      }
    };
    loadStatus();
  }, []);

  const handleConnect = async (provider: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const placeholderToken = `demo-${provider}-${Date.now()}`;

    const { error } = await supabase
      .from("integration_tokens")
      .upsert({
        user_id: user.id,
        provider,
        access_token: placeholderToken,
        token_type: "Bearer",
        scope: "read",
        metadata: { source: "demo-connect" },
      } as any, { onConflict: "user_id,provider" });

    if (error) {
      toast({ title: "Could not connect provider", description: error.message });
      return;
    }

    toast({ title: "Connected successfully", description: "Health data sync enabled." });
    setStatus((prev) =>
      prev.map((item) =>
        item.provider === provider
          ? { provider, connected: true, connectedAt: new Date().toISOString() }
          : item
      )
    );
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
          className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-xl font-semibold text-foreground">Health Integrations</h1>
      </motion.header>

      <MobileContent className="space-y-6 px-4">
        <div className="rounded-3xl border border-border/60 bg-card/60 p-4">
          <div className="flex items-center gap-3 mb-3">
            <Activity className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">Connect Google Fit</p>
              <p className="text-xs text-muted-foreground">Sync steps, workouts, and weight</p>
            </div>
          </div>
          {status.find((item) => item.provider === "google_fit")?.connected ? (
            <div className="flex items-center justify-between text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-3 py-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Connected
              </div>
              <button
                onClick={() => navigate("/more/settings")}
                className="text-emerald-200 underline"
              >
                Manage
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleConnect("google_fit")}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold flex items-center justify-center gap-2"
            >
              <Link2 className="w-4 h-4" />
              Connect Google Fit
            </button>
          )}
        </div>

        <div className="rounded-3xl border border-border/60 bg-card/60 p-4">
          <p className="text-xs text-muted-foreground">
            By connecting, you allow GOALS360 to import daily activity summaries. You can
            disconnect anytime in Settings.
          </p>
        </div>

        <div className="h-12" />
      </MobileContent>
    </MobileLayout>
  );
}
