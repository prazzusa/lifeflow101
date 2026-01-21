import "https://deno.land/x/xhr@0.1.0/mod.ts";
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
    const apiKey = Deno.env.get("LOVABLE_API_KEY");

    if (!supabaseUrl || !supabaseAnon) {
      throw new Error("Supabase env not configured.");
    }

    const supabase = createClient(supabaseUrl, supabaseAnon, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
    });

    const { data: authData } = await supabase.auth.getUser();
    const userId = body.user_id || authData?.user?.id;
    if (!userId) throw new Error("user_id is required.");

    const monthStart = body.month_start || new Date().toISOString().slice(0, 7) + "-01";
    const monthEnd = body.month_end || new Date().toISOString().split("T")[0];

    const [reflections, checkIns, workouts, badges] = await Promise.all([
      supabase
        .from("reflections")
        .select("content, reflection_date")
        .eq("user_id", userId)
        .gte("reflection_date", monthStart)
        .lte("reflection_date", monthEnd),
      supabase
        .from("check_ins")
        .select("mood, check_in_date")
        .eq("user_id", userId)
        .gte("check_in_date", monthStart)
        .lte("check_in_date", monthEnd),
      supabase
        .from("workouts")
        .select("workout_date, calories")
        .eq("user_id", userId)
        .gte("workout_date", monthStart)
        .lte("workout_date", monthEnd),
      supabase
        .from("user_badges")
        .select("earned_at, badges(name)")
        .eq("user_id", userId)
        .gte("earned_at", monthStart)
        .lte("earned_at", monthEnd),
    ]);

    const moodSummary = (checkIns.data || []).reduce<Record<string, number>>((acc, entry) => {
      acc[entry.mood] = (acc[entry.mood] || 0) + 1;
      return acc;
    }, {});

    const prompt = `Write a short monthly recap story (120-160 words) for a wellness app.
Reflections: ${JSON.stringify(reflections.data || [])}
Moods: ${JSON.stringify(moodSummary)}
Workouts: ${workouts.data?.length || 0}
Badges: ${badges.data?.map((b: any) => b.badges?.name).filter(Boolean).join(", ") || "none"}
Return JSON with {"story":"..."} only.`;

    let story = `This month you showed up with steady momentum. You logged ${
      workouts.data?.length || 0
    } workouts and captured moments of reflection. Keep building on the habits that felt easiest and protect the time slots where you felt most energized.`;

    if (apiKey) {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content: "You are a helpful wellness assistant. Return valid JSON only.",
            },
            { role: "user", content: prompt },
          ],
          temperature: 0.7,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices[0].message.content
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim();
        story = JSON.parse(content).story || story;
      }
    }

    await supabase.from("narratives").insert({
      user_id: userId,
      narrative_month: monthStart,
      narrative_type: "story",
      content: story,
      mood_summary: moodSummary,
    });

    return new Response(JSON.stringify({ story }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
