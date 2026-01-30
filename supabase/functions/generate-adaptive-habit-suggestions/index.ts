import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Input validation
const sanitizeString = (input: unknown, maxLength: number = 50): string => {
  if (typeof input !== 'string') return '';
  return input.replace(/[<>]/g, '').slice(0, maxLength).trim();
};

const sanitizeArray = (input: unknown, maxItems: number = 10, maxItemLength: number = 50): string[] => {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, maxItems)
    .filter((item): item is string => typeof item === 'string')
    .map(item => sanitizeString(item, maxItemLength));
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

    const body = await req.json();

    const { data: habits } = await supabase
      .from("habits")
      .select("id, title, category, completed, completed_at")
      .eq("user_id", userId)
      .limit(100);

    const totalHabits = habits?.length || 0;
    const completedHabits = habits?.filter((h) => h.completed).length || 0;
    const completionRate = totalHabits > 0 ? completedHabits / totalHabits : 0;

    const suggestions: any[] = [];
    
    // Sanitize inputs
    const focusAreas = sanitizeArray(body.focus_areas);
    const personalHabits = sanitizeArray(body.personal_habits);
    const professionalHabits = sanitizeArray(body.professional_habits);
    const persona = sanitizeString(body.persona_type, 30) || "balanced";

    if (totalHabits === 0) {
      suggestions.push(
        {
          id: "base-1",
          title: "10 min walk",
          icon: "🚶",
          category: "fitness",
          reason: "A simple start builds momentum.",
          weight: 0.9,
        },
        {
          id: "base-2",
          title: "5 min journal",
          icon: "📝",
          category: "personal",
          reason: "Short reflection boosts consistency.",
          weight: 0.85,
        }
      );
    }

    if (completionRate < 0.4) {
      suggestions.push(
        {
          id: "rule-1",
          title: "2 min reset",
          icon: "🧘",
          category: "personal",
          reason: "Low effort habits help rebuild streaks.",
          weight: 0.8,
        },
        {
          id: "rule-2",
          title: "Hydrate early",
          icon: "💧",
          category: "fitness",
          reason: "Start the day with a quick win.",
          weight: 0.75,
        }
      );
    }

    if (persona === "professional-driven" || focusAreas.includes("professional")) {
      suggestions.push({
        id: "work-1",
        title: professionalHabits.includes("schedule")
          ? "Plan tomorrow"
          : "15 min focus block",
        icon: "🎯",
        category: "professional",
        reason: "Builds consistency in work routines.",
        weight: 0.7,
      });
    }

    if (persona === "fitness-focused" || focusAreas.includes("fitness")) {
      suggestions.push({
        id: "fit-1",
        title: "Track workout",
        icon: "📊",
        category: "fitness",
        reason: "Progress visibility drives motivation.",
        weight: 0.7,
      });
    }

    if (persona === "wellness-seeker" || focusAreas.includes("personal")) {
      suggestions.push({
        id: "well-1",
        title: personalHabits.includes("stress")
          ? "5 min breathing"
          : "Evening wind-down",
        icon: "🌙",
        category: "personal",
        reason: "Supports consistent recovery.",
        weight: 0.65,
      });
    }

    const deduped = Array.from(
      new Map(
        suggestions.map((s) => [String(s.title).toLowerCase(), s])
      ).values()
    )
      .sort((a, b) => (b.weight || 0) - (a.weight || 0))
      .slice(0, 6);

    // Note: habit_suggestions table doesn't exist in schema, skip insert
    // The suggestions are returned directly to the client

    return new Response(JSON.stringify({ suggestions: deduped }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in generate-adaptive-habit-suggestions:", error);
    return new Response(
      JSON.stringify({ error: "An error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
