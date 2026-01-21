import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const challenges = [
  { title: "2-min breathing", body: "Take 10 deep breaths to reset your focus." },
  { title: "Hydration boost", body: "Drink a glass of water right now." },
  { title: "Desk stretch", body: "Stand and stretch for 90 seconds." },
  { title: "Gratitude ping", body: "Write one thing you are grateful for." },
];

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

    const challenge = challenges[Math.floor(Math.random() * challenges.length)];

    if (body.insert_notification !== false) {
      await supabase.from("notifications").insert({
        user_id: userId,
        type: "micro_challenge",
        title: challenge.title,
        body: challenge.body,
        data: { source: "daily-challenge" },
      });
    }

    return new Response(JSON.stringify({ challenge }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
