import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnon = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !supabaseAnon) {
      throw new Error("Supabase env not configured.");
    }

    const supabase = createClient(supabaseUrl, supabaseAnon, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
    });

    const { data: authData } = await supabase.auth.getUser();
    const userId = body.user_id || authData?.user?.id;
    if (!userId) throw new Error("user_id is required.");

    const { data: tokens } = await supabase
      .from("integration_tokens")
      .select("provider")
      .eq("user_id", userId);

    if (!tokens || tokens.length === 0) {
      return new Response(JSON.stringify({ imported: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const today = new Date().toISOString().split("T")[0];
    const demoSteps = Math.floor(3000 + Math.random() * 5000);
    const demoWeight = 70 + Math.random() * 3;

    const entries = [
      { activity_type: "steps", value: demoSteps, unit: "count" },
      { activity_type: "weight", value: Number(demoWeight.toFixed(1)), unit: "kg" },
    ];

    const { error } = await supabase.from("imported_activities").insert(
      entries.map((entry) => ({
        user_id: userId,
        provider: tokens[0].provider,
        activity_date: today,
        ...entry,
        metadata: { source: "demo-import" },
      }))
    );

    if (error) throw error;

    return new Response(JSON.stringify({ imported: entries.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
