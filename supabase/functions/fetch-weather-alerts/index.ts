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
    const weatherKey = Deno.env.get("WEATHER_API_KEY");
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
      const location = profile.location as { lat?: number; lon?: number };
      const lat = typeof location?.lat === 'number' ? location.lat : null;
      const lon = typeof location?.lon === 'number' ? location.lon : null;
      
      // Validate lat/lon are within valid ranges
      if (lat !== null && lon !== null && 
          lat >= -90 && lat <= 90 && 
          lon >= -180 && lon <= 180) {
        try {
          const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${encodeURIComponent(weatherKey)}&units=metric`;
          const resp = await fetch(url);
          if (resp.ok) {
            const data = await resp.json();
            if (typeof data.main?.temp === 'number') {
              if (data.main.temp > 30) {
                alertText = "High heat today — hydrate and avoid midday sun.";
              } else if (data.main.temp < 5) {
                alertText = "Cold day ahead — warm up before workouts.";
              } else if (data.weather?.[0]?.main === "Rain") {
                alertText = "Rainy weather — consider an indoor workout.";
              }
            }
          }
        } catch (weatherError) {
          console.error("Weather API error:", weatherError);
          // Use default alert
        }
      }
    }

    await supabase.from("notifications").insert({
      user_id: userId,
      type: "weather_alert",
      title: "Weather alert",
      message: alertText,
      metadata: { source: "weather" },
    });

    return new Response(JSON.stringify({ alerts: [alertText] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in fetch-weather-alerts:", error);
    return new Response(
      JSON.stringify({ error: "An error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
