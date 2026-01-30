import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const getStreakDays = (dates: string[]) => {
  const unique = Array.from(new Set(dates)).sort().reverse();
  if (unique.length === 0) return 0;
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < unique.length; i++) {
    const check = new Date(today);
    check.setDate(check.getDate() - i);
    const dateStr = check.toISOString().split("T")[0];
    if (unique.includes(dateStr)) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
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

    const { data: badges } = await supabase.from("badges").select("*").limit(50);
    if (!badges || badges.length === 0) {
      return new Response(JSON.stringify({ awarded: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: existing } = await supabase
      .from("user_badges")
      .select("badge_id")
      .eq("user_id", userId)
      .limit(100);

    const earnedIds = new Set((existing || []).map((b) => b.badge_id));

    const { data: workouts } = await supabase
      .from("workouts")
      .select("workout_date")
      .eq("user_id", userId)
      .limit(500);

    const { data: habits } = await supabase
      .from("habits")
      .select("completed_at, completed")
      .eq("user_id", userId)
      .limit(500);

    const completedDates = (habits || [])
      .filter((h) => h.completed && h.completed_at)
      .map((h) => h.completed_at?.split("T")[0] as string);

    const streakDays = getStreakDays(completedDates);
    const totalHabitsCompleted = (habits || []).filter((h) => h.completed).length;

    const now = new Date();
    const windowStart = new Date();
    windowStart.setDate(now.getDate() - 7);
    const workoutCount = (workouts || []).filter((w) => {
      return new Date(w.workout_date) >= windowStart;
    }).length;

    const toAward = badges.filter((badge) => {
      if (earnedIds.has(badge.id)) return false;
      const criteria = (badge as any).criteria || {};
      if (criteria.type === "streak") {
        return streakDays >= (criteria.days || 0);
      }
      if (criteria.type === "workouts") {
        return workoutCount >= (criteria.count || 0);
      }
      if (criteria.type === "habits") {
        return totalHabitsCompleted >= (criteria.count || 0);
      }
      return false;
    });

    if (toAward.length > 0) {
      await supabase.from("user_badges").insert(
        toAward.slice(0, 10).map((badge) => ({
          user_id: userId,
          badge_id: badge.id,
        }))
      );
    }

    return new Response(JSON.stringify({ awarded: toAward.map((b) => (b as any).slug || b.name) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in award-badges:", error);
    return new Response(
      JSON.stringify({ error: "An error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
