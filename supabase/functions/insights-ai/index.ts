// Insights AI: weekly digest + mood correlations
// Uses Lovable AI Gateway. Requires user JWT.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authClient = createClient(SUPABASE_URL, SERVICE_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await authClient.auth.getUser(token);
    const user = userData.user;
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const mode: "digest" | "correlations" = body.mode === "correlations" ? "correlations" : "digest";

    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    const since = new Date();
    since.setDate(since.getDate() - 30);
    const sinceStr = since.toISOString().slice(0, 10);

    const [checkIns, reflections, habits, workouts, foodLogs, water] = await Promise.all([
      sb.from("check_ins").select("check_in_date,mood,energy_tags").eq("user_id", user.id).gte("check_in_date", sinceStr),
      sb.from("reflections").select("reflection_date,mood,tags,content").eq("user_id", user.id).gte("reflection_date", sinceStr),
      sb.from("habit_events").select("event_date,habit_title,event_type").eq("user_id", user.id).gte("event_date", sinceStr),
      sb.from("workouts").select("workout_date,workout_type,duration_minutes").eq("user_id", user.id).gte("workout_date", sinceStr),
      sb.from("food_logs").select("log_date,total_calories").eq("user_id", user.id).gte("log_date", sinceStr),
      sb.from("water_logs").select("log_date,amount_ml").eq("user_id", user.id).gte("log_date", sinceStr),
    ]);

    const summary = {
      checkIns: checkIns.data ?? [],
      reflections: (reflections.data ?? []).map((r: any) => ({
        date: r.reflection_date,
        mood: r.mood,
        tags: r.tags,
        snippet: (r.content || "").slice(0, 140),
      })),
      habitEvents: habits.data ?? [],
      workouts: workouts.data ?? [],
      nutrition: foodLogs.data ?? [],
      water: water.data ?? [],
    };

    const systemPrompt =
      mode === "digest"
        ? `You are a calm, supportive wellness coach for a reflection-first app. Write a warm, concise weekly digest (max 140 words) for the user based on their last 30 days of data. Highlight patterns gently, celebrate small wins, and offer one supportive next step. Avoid clinical or judgmental language. No streak shaming. Use markdown with a short heading and 2-3 bullets.`
        : `You are a calm wellness pattern analyst. Find up to 4 supportive correlations between the user's mood/energy and their behaviors (habits, workouts, nutrition, water, sleep). Be tentative ("seems to", "tends to") — never claim causation. Each insight: short title + 1 sentence. Return strictly via the provided tool.`;

    const userPrompt = `Data (last 30 days):\n${JSON.stringify(summary).slice(0, 12000)}`;

    const aiBody: any = {
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    };

    if (mode === "correlations") {
      aiBody.tools = [
        {
          type: "function",
          function: {
            name: "report_correlations",
            description: "Return supportive mood/behavior correlations.",
            parameters: {
              type: "object",
              properties: {
                insights: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      detail: { type: "string" },
                      sentiment: { type: "string", enum: ["positive", "neutral", "watch"] },
                    },
                    required: ["title", "detail", "sentiment"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["insights"],
              additionalProperties: false,
            },
          },
        },
      ];
      aiBody.tool_choice = { type: "function", function: { name: "report_correlations" } };
    }

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(aiBody),
    });

    if (resp.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit reached. Please try again shortly." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (resp.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!resp.ok) {
      const t = await resp.text();
      console.error("AI gateway error", resp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await resp.json();

    if (mode === "correlations") {
      const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
      const args = toolCall?.function?.arguments;
      let parsed: any = { insights: [] };
      try {
        parsed = typeof args === "string" ? JSON.parse(args) : args ?? parsed;
      } catch (_) {}
      return new Response(JSON.stringify({ insights: parsed.insights ?? [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const text = data.choices?.[0]?.message?.content ?? "";
    return new Response(JSON.stringify({ digest: text }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("insights-ai error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
