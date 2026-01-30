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
    // Validate authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnon = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !supabaseAnon) {
      throw new Error("Server configuration error");
    }

    const supabase = createClient(supabaseUrl, supabaseAnon, {
      global: { headers: { Authorization: authHeader } },
    });

    // Validate user token
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub;
    if (!userId) {
      return new Response(
        JSON.stringify({ error: "Invalid user session" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: goals } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", userId)
      .neq("status", "completed")
      .limit(50);

    if (!goals || goals.length === 0) {
      return new Response(JSON.stringify({ updated: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: workouts } = await supabase
      .from("workouts")
      .select("workout_date, duration_minutes, calories")
      .eq("user_id", userId)
      .limit(500);

    const { data: habits } = await supabase
      .from("habits")
      .select("completed_at, completed")
      .eq("user_id", userId)
      .limit(500);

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
    if (atRiskGoals.length > 0 && atRiskGoals.length <= 5) {
      await supabase.from("notifications").insert(
        atRiskGoals.map((goal) => ({
          user_id: userId,
          type: "insight",
          title: "Goal at risk",
          message: "You're behind pace. Consider adjusting your plan.",
          metadata: { goal_id: goal.id },
        }))
      );
    }

    return new Response(JSON.stringify({ updated: updates.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in update-goal-progress:", error);
    return new Response(
      JSON.stringify({ error: "An error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
