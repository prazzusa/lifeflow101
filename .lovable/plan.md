
# Goals360 — Deep-Dive Enhancement Plan

After reviewing the architecture (Home, Insights, Journal, Fitness, Nutrition, Check-In, Discover, More, Alcohol, Virtual Pet, Badges, Narratives, Reminders, Notifications, Auth, Subscriptions) and supporting infra (Supabase tables, edge functions, FCM, Capacitor), here are prioritized enhancements grouped by impact.

---

## 1. Data Integrity & Architecture (highest leverage)

**1.1 Unify habits source of truth**
HomePage still reads/writes `localStorage.goals360_habits` while a `habits` table exists with RLS. This causes drift, multi-device desync, and skews Insights/Journal counts.
→ Migrate HomePage to `useHabits` + Supabase mutations; keep localStorage only as an offline cache hydrated from cloud.

**1.2 Eliminate residual purple in Insights detail surfaces**
`InsightsPage` Weight tile uses `from-violet-500/20 ... #8B5CF6 / #A78BFA`, violating the no-purple-for-details memory.
→ Replace with the unified slate/teal palette already used on Mood/Workout details.

**1.3 Add a `user_roles` table + `has_role()` SECURITY DEFINER**
There is no admin/role separation today. Future admin tools (badge curation, content moderation for Discover, support tooling) need this from day one to avoid privilege-escalation refactors later.

**1.4 Foreign keys on user-scoped tables**
None of `habits`, `goals`, `food_logs`, `workouts`, etc. declare `user_id` FK to `auth.users`. Add `ON DELETE CASCADE` so account deletion (Privacy screen) is reliable and atomic.

**1.5 Add `updated_at` triggers consistently**
Several tables have `updated_at` columns but no trigger using `update_updated_at_column()`. Wire them up so realtime/sync logic works.

---

## 2. Insights & Analytics

**2.1 Cross-domain correlations panel**
You already have mood + workouts + nutrition + sleep-adjacent data. Add a "What moves your mood?" panel: correlate mood score with workout days, calorie variance, alcohol, and reflection completion (last 30/90d).

**2.2 Weekly digest narrative**
Extend the existing `narratives` system + `generate-narrative` edge function to push a Sunday-evening AI summary as a `notifications` row with `type='insight'` and a deep link to a new `/insights/weekly` route.

**2.3 Streak quality, not just length**
Today's streak counters are raw consecutive days. Add "consistency score" (e.g., 5 of last 7 days) to reduce streak anxiety — aligns with the calm-and-supportive product memory.

**2.4 Goal forecasting on Home**
`goalMetrics` already computes probability. Surface a tiny sparkline of expected vs actual progress on the GoalReminderCard.

---

## 3. AI & Personalization

**3.1 Voice-first reflections**
Voice reflection exists. Extend with: live transcription preview, 60s cap, auto mood-tag confidence indicator, and store waveform thumbnail so Memory Lane shows audio entries distinctly.

**3.2 Adaptive notification timing**
`useAdaptiveSuggestions` + `habit_events` (with `time_of_day`) have enough signal. Schedule reminders at the user's historically most-completed time-of-day instead of fixed times.

**3.3 Smart food logging**
- Add "log similar to yesterday" one-tap on LogFoodPage.
- AI portion estimation from a photo via `google/gemini-3-flash-preview` (already in supported models).
- Cache last 50 USDA lookups per user in a new `food_search_cache` table to cut Edamam/USDA latency.

**3.4 Failure-pattern coaching**
`analyze-failure-patterns` edge function exists but isn't surfaced. Add a "Why I missed this week" card in Journal Insights that calls it on demand.

---

## 4. UX / Mobile Polish

**4.1 Skeleton parity across pages**
HomePage now has skeleton loading. Apply the same pattern to InsightsPage, JournalHomePage, FitnessPage, MorePage to remove the residual flash.

**4.2 Pull-to-refresh on key lists**
Insights, Journal Reflect, Notifications. Use a lightweight Capacitor-aware implementation; falls back to a swipe gesture on web.

**4.3 Empty-state CTAs**
Several tiles show "(demo)" data instead of inviting action. Replace with a single primary action (e.g., "Log first workout") matching the calm/supportive tone.

**4.4 Undo everywhere, never destructive dialogs**
Habit complete already has Undo. Extend to: deleting a reminder, removing a food entry, dismissing a notification — instead of confirm dialogs. Matches calm-minimal memory.

**4.5 Quick-log palette (cmd-k style)**
A bottom sheet triggered from FAB long-press: "Log water · Log meal · Log workout · Quick reflect · Check-in". Reduces 2-tap flows to 1-tap.

---

## 5. Engagement & Retention

**5.1 Memory Lane resurfacing**
Auto-surface a "1 month ago today" card on Home once per day, sourced from `reflections` and `check_ins`. Cheap, emotionally resonant, retention-positive.

**5.2 Badge taxonomy expansion**
Current badges are mostly count-based. Add quality badges (e.g., "Honest Week" for 7 consecutive check-ins regardless of mood, "Comeback" for resuming after a 7+ day gap). Aligns with "no aggressive streaks" memory.

**5.3 Shareable story cards**
StoriesPage exists. Add an export-to-image (1080×1920) for a weekly recap users can share — drives organic growth.

**5.4 Onboarding to first value in <60s**
Today onboarding collects a lot before any payoff. Reorder: pick 1 focus area → see a personalized Home immediately → defer the rest into "complete your profile" prompts.

---

## 6. Platform / Infrastructure

**6.1 Offline queue**
Wrap Supabase writes (habits, water, food, reflections) in a local outbox; flush on reconnect. The app is mobile-first and currently fails silently when offline.

**6.2 Realtime for cross-device sync**
Enable `supabase_realtime` on `habits`, `reminders`, `goals`, `notifications`. Subscribe in the relevant hooks.

**6.3 Storage bucket for avatars and voice notes**
No storage buckets exist. Create `avatars` (public) and `voice-notes` (private, RLS by user_id prefix).

**6.4 Edge function hygiene**
- Add structured logging + error capture to `search-food`, `generate-discover-content`, `generate-narrative`.
- Rate-limit per user_id (Postgres counter table) to protect Lovable AI quota.

**6.5 PWA / manifest polish**
`manifest.json` exists but icons/README suggest it's incomplete. Audit icons, add maskable variants, set `display: standalone`, register `sw.js` for asset caching only (avoid stale data).

---

## 7. Monetization

**7.1 Trial-end soft paywall**
`subscriptions` table + `get_user_subscription_status` are in place. Add a calm "Your trial ends in N days" banner on Home and a Premium-only badge on AI-powered features (Discover refresh, Weekly Narrative, AI portion estimate).

**7.2 Stripe checkout integration**
Currently no payments wired. Use the Stripe connector to actually charge. Annual plan default selection (industry conversion lift).

---

## 8. Security & Privacy (incremental on top of recent fixes)

- Move `LOVABLE_API_KEY` calls strictly server-side (verify no client edge invocation passes it through).
- Add Supabase Auth rate limits via Auth config for password reset.
- Audit `localStorage` keys; ensure any user-identifying data is namespaced by user_id (per existing memory) — HomePage's `goals360_habits` is the main violator.
- Sanitize reflection content render paths (any `dangerouslySetInnerHTML`? grep before shipping).

---

## Suggested Sequencing (if you want to execute incrementally)

```text
Phase 1 (data correctness):     1.1, 1.2, 1.4, 6.2, 8 audits
Phase 2 (delight):              4.1, 4.2, 4.4, 5.1, 2.3
Phase 3 (AI value):             2.1, 2.2, 3.2, 3.4
Phase 4 (growth + revenue):     5.3, 5.4, 7.1, 7.2
Phase 5 (platform):             6.1, 6.3, 6.4, 6.5, 1.3, 1.5
```

---

## What I'd start with this week

Three changes with the highest ROI and lowest risk:

1. **1.1 Unify habits to Supabase** — fixes the most user-visible inconsistency.
2. **1.2 Remove violet from Weight tile** — one-file cleanup, restores design-system consistency.
3. **5.1 "1 month ago today" Memory Lane card on Home** — pure additive feature, high emotional payoff, uses existing data.

Reply with which phase (or specific items) you want me to implement first and I'll switch to build mode.
