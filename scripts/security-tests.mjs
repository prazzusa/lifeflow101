import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !anonKey || !serviceRoleKey) {
  console.error("Missing SUPABASE_URL, SUPABASE_ANON_KEY, or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });

const randomEmail = (label) => `security-${label}-${crypto.randomUUID()}@example.com`;
const password = "TestPass!123456";

let failed = false;
const log = (status, message) => {
  if (status === "FAIL") failed = true;
  console.log(`${status}: ${message}`);
};

const run = async () => {
  const userAEmail = randomEmail("a");
  const userBEmail = randomEmail("b");

  const { data: userA } = await admin.auth.admin.createUser({
    email: userAEmail,
    password,
    email_confirm: true,
  });
  const { data: userB } = await admin.auth.admin.createUser({
    email: userBEmail,
    password,
    email_confirm: true,
  });

  if (!userA?.user || !userB?.user) {
    log("FAIL", "Failed to create test users");
    process.exit(1);
  }

  const anon = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } });
  const { data: signInA, error: signInErrorA } = await anon.auth.signInWithPassword({
    email: userAEmail,
    password,
  });
  const { data: signInB, error: signInErrorB } = await anon.auth.signInWithPassword({
    email: userBEmail,
    password,
  });

  if (signInErrorA || signInErrorB) {
    log("FAIL", "Failed to sign in test users");
    process.exit(1);
  }

  const tokenA = signInA.session?.access_token;
  const tokenB = signInB.session?.access_token;

  const clientA = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${tokenA}` } },
    auth: { persistSession: false },
  });
  const clientB = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${tokenB}` } },
    auth: { persistSession: false },
  });

  const cleanup = async () => {
    const ids = [userA.user.id, userB.user.id];
    await admin.from("habits").delete().in("user_id", ids);
    await admin.from("reflections").delete().in("user_id", ids);
    await admin.from("workouts").delete().in("user_id", ids);
    await admin.from("food_logs").delete().in("user_id", ids);
    await admin.from("weight_logs").delete().in("user_id", ids);
    await admin.from("reminders").delete().in("user_id", ids);
    await admin.from("check_ins").delete().in("user_id", ids);
    await admin.from("favorite_foods").delete().in("user_id", ids);
    await admin.auth.admin.deleteUser(userA.user.id);
    await admin.auth.admin.deleteUser(userB.user.id);
  };

  try {
    // Insert with spoofed user_id should be overridden to auth.uid()
    const { data: habitInsert, error: habitError } = await clientA
      .from("habits")
      .insert({
        user_id: userB.user.id,
        title: "Test habit <script>alert(1)</script>",
        icon: "✅",
        category: "personal",
      })
      .select()
      .single();

    if (habitError || !habitInsert) {
      log("FAIL", "Habit insert failed");
      throw habitError;
    }
    if (habitInsert.user_id !== userA.user.id) {
      log("FAIL", "user_id spoofing was not prevented");
    } else {
      log("PASS", "Ownership enforcement on INSERT");
    }

    // Update user_id should fail
    const { error: updateError } = await clientA
      .from("habits")
      .update({ user_id: userB.user.id })
      .eq("id", habitInsert.id);

    if (!updateError) {
      log("FAIL", "user_id update was allowed");
    } else {
      log("PASS", "Ownership enforcement on UPDATE");
    }

    // B cannot read A's row
    const { data: bRead } = await clientB.from("habits").select("*").eq("id", habitInsert.id);
    if (bRead && bRead.length > 0) {
      log("FAIL", "Cross-user read allowed");
    } else {
      log("PASS", "RLS cross-user read blocked");
    }

    // Unauthenticated insert should fail
    const anonClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } });
    const { error: anonInsertError } = await anonClient
      .from("habits")
      .insert({ title: "Anon habit", icon: "✅", category: "personal" });
    if (!anonInsertError) {
      log("FAIL", "Unauthenticated insert allowed");
    } else {
      log("PASS", "Unauthenticated insert blocked");
    }

    // Sanitization check
    const { data: reflection, error: reflectionError } = await clientA
      .from("reflections")
      .insert({
        content: `<script>alert("x")</script><img src=x onerror=alert(1) /> javascript:alert(1)`,
      })
      .select()
      .single();

    if (reflectionError || !reflection) {
      log("FAIL", "Reflection insert failed");
    } else {
      const content = reflection.content || "";
      if (content.includes("<script") || content.includes("onerror") || content.includes("javascript:")) {
        log("FAIL", "Sanitization failed for reflections.content");
      } else {
        log("PASS", "Sanitization for reflections.content");
      }
    }

    // Audit events should be present
    const { data: auditRows } = await clientA
      .from("audit_events")
      .select("*")
      .eq("actor_user_id", userA.user.id)
      .eq("entity_type", "habits")
      .limit(1);
    if (auditRows && auditRows.length > 0) {
      log("PASS", "Audit events recorded");
    } else {
      log("FAIL", "Audit events missing");
    }

    // Edge Function auth required
    const searchUrl = `${supabaseUrl}/functions/v1/search-food`;
    const unauthRes = await fetch(searchUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "apple" }),
    });
    if (unauthRes.status === 401) {
      log("PASS", "Edge Function requires auth");
    } else {
      log("FAIL", `Edge Function auth check failed (${unauthRes.status})`);
    }

    // Rate limiting check (test mode)
    let rateLimited = false;
    for (let i = 0; i < 5; i += 1) {
      const res = await fetch(searchUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenA}`,
          "x-rate-limit-test": "true",
        },
        body: JSON.stringify({ query: "apple" }),
      });
      if (res.status === 429) {
        rateLimited = true;
        const retryAfter = res.headers.get("Retry-After");
        if (!retryAfter) {
          log("FAIL", "Rate limit missing Retry-After header");
        }
        break;
      }
    }
    if (rateLimited) {
      log("PASS", "Rate limiting enforced");
    } else {
      log("FAIL", "Rate limiting did not trigger");
    }
    if (failed) {
      process.exitCode = 1;
    }
  } finally {
    await cleanup();
  }
};

run().catch((error) => {
  console.error("FAIL: Security tests failed", error);
  process.exit(1);
});
