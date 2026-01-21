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
    const weatherKey = Deno.env.get("WEATHER_API_KEY");
    if (!supabaseUrl || !supabaseAnon) {
      throw new Error("Supabase env not configured.");
    }

    const supabase = createClient(supabaseUrl, supabaseAnon, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
    });

    const { data: authData } = await supabase.auth.getUser();
    const userId = body.user_id || authData?.user?.id;
    if (!userId) throw new Error("user_id is required.");

    const { data: profile } = await supabase
      .from("profiles")
      .select("location_enabled, location")
      .eq("user_id", userId)
      .maybeSingle();

    if (!profile?.location_enabled || !profile.location) {
      return new Response(JSON.stringify({ alerts: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let alertText = "Weather looks good. Stay hydrated!";
    if (weatherKey) {
      const { lat, lon } = profile.location;
      if (lat && lon) {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${weatherKey}&units=metric`;
        const resp = await fetch(url);
        if (resp.ok) {
          const data = await resp.json();
          if (data.main?.temp > 30) {
            alertText = "High heat today — hydrate and avoid midday sun.";
          } else if (data.main?.temp < 5) {
            alertText = "Cold day ahead — warm up before workouts.";
          } else if (data.weather?.[0]?.main === "Rain") {
            alertText = "Rainy weather — consider an indoor workout.";
          }
        }
      }
    }

    await supabase.from("notifications").insert({
      user_id: userId,
      type: "weather_alert",
      title: "Weather alert",
      body: alertText,
      data: profile.location,
    });

    return new Response(JSON.stringify({ alerts: [alertText] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
