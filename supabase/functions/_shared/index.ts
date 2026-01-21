import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { z } from "npm:zod@3.25.76";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-rate-limit-test",
};

export class SafeError extends Error {
  code: string;
  status: number;
  retryAfter?: number;

  constructor(code: string, message: string, status = 400, retryAfter?: number) {
    super(message);
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

export const safeError = (code: string, message: string, status = 400, retryAfter?: number) =>
  new SafeError(code, message, status, retryAfter);

export const handleCors = (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  return null;
};

export const jsonResponse = (payload: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", ...headers },
  });

export const redactLogs = (input: unknown): unknown => {
  if (input === null || input === undefined) return input;
  if (Array.isArray(input)) return input.map((item) => redactLogs(item));
  if (typeof input === "object") {
    const obj = input as Record<string, unknown>;
    const redacted: Record<string, unknown> = {};
    const sensitiveKeys = ["authorization", "apikey", "apiKey", "password", "token", "secret", "email", "userEmail"];
    Object.entries(obj).forEach(([key, value]) => {
      if (sensitiveKeys.includes(key)) {
        redacted[key] = "***";
      } else {
        redacted[key] = redactLogs(value);
      }
    });
    return redacted;
  }
  return input;
};

export const handleError = (error: unknown, context?: Record<string, unknown>) => {
  if (context) {
    console.error("Edge Function error context:", redactLogs(context));
  }
  if (error instanceof SafeError) {
    const headers: HeadersInit = {};
    if (error.retryAfter) {
      headers["Retry-After"] = String(error.retryAfter);
    }
    return jsonResponse({ error: { code: error.code, message: error.message } }, error.status, headers);
  }

  const message = error instanceof Error ? error.message : "Unknown error";
  console.error("Edge Function error:", message);
  return jsonResponse({ error: { code: "server_error", message: "Internal server error" } }, 500);
};

const getEnv = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) {
    throw safeError("server_misconfigured", `${name} is not configured`, 500);
  }
  return value;
};

const createAnonClient = (token: string) => {
  const supabaseUrl = getEnv("SUPABASE_URL");
  const supabaseAnonKey = getEnv("SUPABASE_ANON_KEY");
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
};

const createAdminClient = () => {
  const supabaseUrl = getEnv("SUPABASE_URL");
  const serviceRoleKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  return createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
};

export const requireAuth = async (req: Request) => {
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    throw safeError("unauthorized", "Missing bearer token", 401);
  }

  const token = authHeader.replace("Bearer ", "").trim();
  if (!token) {
    throw safeError("unauthorized", "Missing bearer token", 401);
  }

  const supabase = createAnonClient(token);
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data?.user) {
    throw safeError("unauthorized", "Invalid or expired token", 401);
  }

  return { userId: data.user.id, user: data.user, token, supabase };
};

export const validateSchema = <T>(payload: unknown, schema: z.ZodSchema<T>) => {
  const result = schema.safeParse(payload);
  if (!result.success) {
    throw safeError("invalid_request", "Invalid request payload", 400);
  }
  return result.data;
};

const toHash = async (input: string) => {
  const buffer = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

export type RateLimitType = "write" | "search" | "export";

export const rateLimit = async (req: Request, route: string, userId: string, type: RateLimitType) => {
  const isProd = ["production", "prod"].includes(
    (Deno.env.get("ENV") || Deno.env.get("NODE_ENV") || "").toLowerCase()
  );
  const isTest = req.headers.get("x-rate-limit-test") === "true" && !isProd;

  const windowSeconds = isTest ? 10 : 60;
  const limits: Record<RateLimitType, number> = isTest
    ? { write: 3, search: 3, export: 2 }
    : isProd
      ? { write: 60, search: 30, export: 10 }
      : { write: 120, search: 120, export: 30 };

  const limit = limits[type];
  const key = await toHash(`${userId}:${route}:${type}`);
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("rate_limits")
    .select("count, window_start")
    .eq("key", key)
    .maybeSingle();

  const now = new Date();
  if (!existing) {
    await admin.from("rate_limits").insert({ key, count: 1, window_start: now.toISOString() });
    return;
  }

  const windowStart = new Date(existing.window_start);
  const elapsedSeconds = (now.getTime() - windowStart.getTime()) / 1000;
  if (elapsedSeconds > windowSeconds) {
    await admin
      .from("rate_limits")
      .upsert({ key, count: 1, window_start: now.toISOString() }, { onConflict: "key" });
    return;
  }

  if (existing.count >= limit) {
    const retryAfter = Math.ceil(windowSeconds - elapsedSeconds);
    throw safeError("rate_limited", "Too many requests", 429, retryAfter);
  }

  await admin
    .from("rate_limits")
    .upsert({ key, count: existing.count + 1, window_start: windowStart.toISOString() }, { onConflict: "key" });
};

export { z };
