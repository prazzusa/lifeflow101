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
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase environment variables not configured.");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get today's date and calculate reminder windows
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];
    
    // Reminder windows: 3 days for weekly, 7 days for monthly, 30 days for yearly
    const reminderWindows = {
      weekly: 3,
      monthly: 7,
      yearly: 30,
    };

    console.log(`Checking goal reminders for ${todayStr}`);

    // Fetch all active goals that haven't been completed
    const { data: goals, error: goalsError } = await supabase
      .from("goals")
      .select("id, user_id, title, goal_type, end_date, current_value, target_value, category")
      .eq("status", "active")
      .eq("completed", false)
      .gte("end_date", todayStr); // Only goals that haven't passed

    if (goalsError) {
      console.error("Error fetching goals:", goalsError);
      throw goalsError;
    }

    if (!goals || goals.length === 0) {
      console.log("No active goals found");
      return new Response(JSON.stringify({ reminders_sent: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Found ${goals.length} active goals`);

    const notificationsToCreate: any[] = [];

    for (const goal of goals) {
      const endDate = new Date(goal.end_date);
      const daysRemaining = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      const goalType = goal.goal_type as keyof typeof reminderWindows;
      const reminderThreshold = reminderWindows[goalType] || 3;

      // Check if goal is within reminder window
      if (daysRemaining <= reminderThreshold && daysRemaining >= 0) {
        const progressPercent = goal.target_value 
          ? Math.round((goal.current_value / goal.target_value) * 100) 
          : 0;

        // Only remind if goal is less than 80% complete
        if (progressPercent < 80) {
          // Check if we already sent a reminder today for this goal
          const { data: existingNotification } = await supabase
            .from("notifications")
            .select("id")
            .eq("user_id", goal.user_id)
            .eq("type", "goal_reminder")
            .gte("created_at", todayStr)
            .single();

          if (!existingNotification) {
            const urgencyText = daysRemaining === 0 
              ? "ends today" 
              : daysRemaining === 1 
                ? "ends tomorrow" 
                : `ends in ${daysRemaining} days`;

            const categoryLabel = goal.category 
              ? goal.category.charAt(0).toUpperCase() + goal.category.slice(1)
              : "General";

            notificationsToCreate.push({
              user_id: goal.user_id,
              type: "goal_reminder",
              title: `Goal reminder: ${goal.title}`,
              message: `Your ${categoryLabel} goal "${goal.title}" ${urgencyText}. You're ${progressPercent}% there!`,
              metadata: {
                goal_id: goal.id,
                goal_type: goal.goal_type,
                days_remaining: daysRemaining,
                progress_percent: progressPercent,
                category: goal.category,
              },
            });

            console.log(`Created reminder for goal: ${goal.title} (${daysRemaining} days remaining)`);
          }
        }
      }
    }

    // Batch insert notifications
    if (notificationsToCreate.length > 0) {
      const { error: insertError } = await supabase
        .from("notifications")
        .insert(notificationsToCreate);

      if (insertError) {
        console.error("Error inserting notifications:", insertError);
        throw insertError;
      }

      console.log(`Successfully created ${notificationsToCreate.length} goal reminders`);
    }

    return new Response(
      JSON.stringify({ reminders_sent: notificationsToCreate.length }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Error in check-goal-reminders:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
