import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";

export type CalendarLinkStatus = {
  googleLinked: boolean;
  appleLinked: boolean;
};

const GOOGLE_LINK_FLAG = "lifeflow_calendar_google_linked";
const APPLE_LINK_FLAG = "lifeflow_calendar_apple_linked";

export const getLinkStatus = (): CalendarLinkStatus => ({
  googleLinked: localStorage.getItem(GOOGLE_LINK_FLAG) === "true",
  appleLinked: localStorage.getItem(APPLE_LINK_FLAG) === "true",
});

export async function connectGoogleCalendar() {
  // Initiates Supabase OAuth with Google Calendar scope.
  // Requires Google provider to be enabled in Supabase and the scope configured.
  const redirectTo = `${window.location.origin}/insights/reminders`;
  await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      scopes: "https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events",
    },
  });
}

export async function markGoogleLinkedIfCallbackPresent() {
  const urlParams = new URLSearchParams(window.location.search);
  const hasOAuthCode = !!urlParams.get("code") || window.location.hash.includes("access_token");
  if (hasOAuthCode) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        localStorage.setItem(GOOGLE_LINK_FLAG, "true");
      }
    } catch {
      // ignore
    }
  }
}

export async function connectAppleCalendar() {
  // Apple Calendar linking works only on iOS via a native plugin.
  // If running natively, prompt to request calendar permissions.
  if (!Capacitor.isNativePlatform()) {
    throw new Error("Apple Calendar linking is available on iOS devices only.");
  }

  // Optional: use @capawesome/capacitor-calendar if installed.
  // We guard the dynamic import so web builds don't fail.
  try {
    const mod = await import(/* @vite-ignore */ "@capawesome/capacitor-calendar");
    const { Calendar } = mod as any;
    const perm = await Calendar.requestPermissions();
    if (perm.calendar === "granted") {
      localStorage.setItem(APPLE_LINK_FLAG, "true");
      return true;
    }
    return false;
  } catch (e) {
    // Plugin not installed; surface a helpful error.
    throw new Error(
      "Calendar plugin not found. Install @capawesome/capacitor-calendar and sync Capacitor."
    );
  }
}
