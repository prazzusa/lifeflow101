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

    const { data: goals } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", userId)
      .neq("status", "completed");

    if (!goals || goals.length === 0) {
      return new Response(JSON.stringify({ updated: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: workouts } = await supabase
      .from("workouts")
      .select("workout_date, duration_minutes, calories")
      .eq("user_id", userId);

    const { data: habits } = await supabase
      .from("habits")
      .select("completed_at, completed")
      .eq("user_id", userId);

    const updates = goals.map((goal) => {
      let currentValue = goal.current_value || 0;
      if (goal.category === "workouts") {
        currentValue = (workouts || []).filter((w) => new Date(w.workout_date) >= new Date(goal.start_date)).length;
      } else if (goal.category === "workout_minutes") {
        currentValue = (workouts || []).reduce((sum, w) => sum + (w.duration_minutes || 0), 0);
      } else if (goal.category === "calories") {
        currentValue = (workouts || []).reduce((sum, w) => sum + (w.calories || 0), 0);
      } else if (goal.category === "habits") {
        currentValue = (habits || []).filter((h) => h.completed && h.completed_at).length;
      }

      let status = goal.status || "active";
      if (goal.end_date) {
        const start = new Date(goal.start_date);
        const end = new Date(goal.end_date);
        const totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000));
        const elapsedDays = Math.max(1, Math.ceil((Date.now() - start.getTime()) / 86400000));
        const expected = Math.min(1, elapsedDays / totalDays);
        const actual = Math.min(1, currentValue / goal.target_value);
        status = actual + 0.05 < expected ? "at_risk" : "active";
      }

      return {
        id: goal.id,
        current_value: currentValue,
        status,
      };
    });

    const { error } = await supabase.from("goals").upsert(updates);
    if (error) throw error;

    const atRiskGoals = updates.filter((u) => u.status === "at_risk");
    if (atRiskGoals.length > 0) {
      await supabase.from("notifications").insert(
        atRiskGoals.map((goal) => ({
          user_id: userId,
          type: "insight",
          title: "Goal at risk",
          body: "You're behind pace. Consider adjusting your plan.",
          data: { goal_id: goal.id },
        }))
      );
    }

    return new Response(JSON.stringify({ updated: updates.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
