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

    const { data: habitEvents } = await supabase
      .from("habit_events")
      .select("habit_id, habit_title, event_type, weekday, time_of_day")
      .eq("user_id", userId);

    const { data: habits } = await supabase
      .from("habits")
      .select("id, title")
      .eq("user_id", userId);

    const insights: { habit: string; insight: string }[] = [];

    if (habitEvents && habitEvents.length > 0 && habits) {
      const grouped: Record<string, any[]> = {};
      habitEvents.forEach((event) => {
        if (!event.habit_id) return;
        grouped[event.habit_id] = grouped[event.habit_id] || [];
        grouped[event.habit_id].push(event);
      });

      Object.entries(grouped).forEach(([habitId, events]) => {
        const total = events.length;
        const misses = events.filter((e) => e.event_type === "missed").length;
        if (total < 4) return;
        const missRate = misses / total;
        if (missRate < 0.4) return;
        const byWeekday: Record<string, number> = {};
        events
          .filter((e) => e.event_type === "missed")
          .forEach((e) => {
            byWeekday[e.weekday] = (byWeekday[e.weekday] || 0) + 1;
          });
        const topWeekday = Object.entries(byWeekday).sort((a, b) => b[1] - a[1])[0]?.[0];
        const habitTitle =
          habits.find((h) => h.id === habitId)?.title ||
          events[0]?.habit_title ||
          "Habit";
        insights.push({
          habit: habitTitle,
          insight: topWeekday
            ? `Misses happen most often on ${topWeekday}. Try shifting the habit time.`
            : "Misses are frequent. Consider lowering the daily target.",
        });
      });
    }

    if (insights.length === 0) {
      insights.push({
        habit: "No dominant pattern yet",
        insight: "Track a few more days to unlock personalized patterns.",
      });
    }

    if (body.notify && insights.length > 0) {
      await supabase.from("notifications").insert({
        user_id: userId,
        type: "insight",
        title: "Behavioural insight",
        body: insights[0].insight,
        data: { habit: insights[0].habit },
      });
    }

    return new Response(JSON.stringify({ insights }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
