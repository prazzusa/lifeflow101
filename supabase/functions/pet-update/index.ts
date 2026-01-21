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

    const today = new Date().toISOString().split("T")[0];
    const { data: habits } = await supabase
      .from("habits")
      .select("completed, completed_at")
      .eq("user_id", userId);

    const completedToday = (habits || []).some(
      (habit) => habit.completed && habit.completed_at?.startsWith(today)
    );

    const { data: pet } = await supabase
      .from("virtual_pets")
      .select("id, health")
      .eq("user_id", userId)
      .maybeSingle();

    if (!pet) {
      await supabase.from("virtual_pets").insert({ user_id: userId });
      return new Response(JSON.stringify({ updated: true, health: 70 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const delta = completedToday ? 1 : -3;
    const nextHealth = Math.max(0, Math.min(100, (pet.health || 70) + delta));
    await supabase
      .from("virtual_pets")
      .update({ health: nextHealth, last_updated: new Date().toISOString() })
      .eq("id", pet.id);

    return new Response(JSON.stringify({ updated: true, health: nextHealth }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
