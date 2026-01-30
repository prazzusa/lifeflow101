import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Input validation
const isValidDateString = (str: unknown): boolean => {
  if (typeof str !== 'string') return false;
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(str)) return false;
  const date = new Date(str);
  return !isNaN(date.getTime());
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
    const apiKey = Deno.env.get("LOVABLE_API_KEY");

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

    const body = await req.json();
    
    // Validate and sanitize date inputs
    const defaultMonthStart = new Date().toISOString().slice(0, 7) + "-01";
    const defaultMonthEnd = new Date().toISOString().split("T")[0];
    
    const monthStart = isValidDateString(body.month_start) ? body.month_start : defaultMonthStart;
    const monthEnd = isValidDateString(body.month_end) ? body.month_end : defaultMonthEnd;

    const [reflections, checkIns, workouts, badges] = await Promise.all([
      supabase
        .from("reflections")
        .select("content, reflection_date")
        .eq("user_id", userId)
        .gte("reflection_date", monthStart)
        .lte("reflection_date", monthEnd)
        .limit(100),
      supabase
        .from("check_ins")
        .select("mood, check_in_date")
        .eq("user_id", userId)
        .gte("check_in_date", monthStart)
        .lte("check_in_date", monthEnd)
        .limit(100),
      supabase
        .from("workouts")
        .select("workout_date, calories")
        .eq("user_id", userId)
        .gte("workout_date", monthStart)
        .lte("workout_date", monthEnd)
        .limit(100),
      supabase
        .from("user_badges")
        .select("earned_at, badges(name)")
        .eq("user_id", userId)
        .gte("earned_at", monthStart)
        .lte("earned_at", monthEnd)
        .limit(20),
    ]);

    const moodSummary = (checkIns.data || []).reduce<Record<string, number>>((acc, entry) => {
      if (typeof entry.mood === 'string' && entry.mood.length < 50) {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1;
      }
      return acc;
    }, {});

    const workoutCount = workouts.data?.length || 0;
    const badgeNames = badges.data?.map((b: any) => b.badges?.name).filter(Boolean).slice(0, 5).join(", ") || "none";

    const prompt = `Write a short monthly recap story (120-160 words) for a wellness app.
Reflections count: ${reflections.data?.length || 0}
Moods: ${JSON.stringify(moodSummary)}
Workouts: ${workoutCount}
Badges: ${badgeNames}
Return JSON with {"story":"..."} only.`;

    let story = `This month you showed up with steady momentum. You logged ${workoutCount} workouts and captured moments of reflection. Keep building on the habits that felt easiest and protect the time slots where you felt most energized.`;

    if (apiKey) {
      try {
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
          const parsed = JSON.parse(content);
          if (typeof parsed.story === 'string' && parsed.story.length <= 1000) {
            story = parsed.story;
          }
        }
      } catch (aiError) {
        console.error("AI generation error:", aiError);
        // Use fallback story
      }
    }

    await supabase.from("narratives").insert({
      user_id: userId,
      narrative_month: monthStart,
      narrative_type: "story",
      content: story.slice(0, 2000), // Limit content size
      mood_summary: moodSummary,
    });

    return new Response(JSON.stringify({ story }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in generate-narrative:", error);
    return new Response(
      JSON.stringify({ error: "An error occurred generating your narrative" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
