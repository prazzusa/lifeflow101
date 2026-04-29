# Free vs Paid Feature Plan

Today the `subscriptions` table exists and memory references Standard/Premium tiers, but **no code actually gates anything** — every feature is open. This plan defines the tiers, then wires gating into the app.

## 1. Proposed tier map

The app already has ~3 natural tiers based on cost (AI calls, depth) and habit-forming value (logging). Recommendation:

### Free (forever — hook users in)
Core daily loop so the app feels useful without paying.
- Daily Check-In (mood + 1 reflection/day)
- Home dashboard, Daily Snapshot, streaks
- Up to **3 active habits** + habit completion
- Up to **3 active goals** at a time
- Water tracking
- Manual food logging (no USDA search) — **10 entries/day**
- Manual workout logging — basic exercises only
- Reminders — **up to 5 active**
- Basic Insights tiles (Mood, Habits) — current week only
- Journal — daily reflections only
- 1 device, no export

### Standard ($3.99/mo, $2.99/mo annual)
Removes friction limits + unlocks richer logging.
- **Unlimited** habits, goals, reminders
- **USDA food search** + barcode (when added) + favorites + custom foods
- Full **exercise database** (250+) + cardio/strength logging
- **InBody / weight composition** logging
- **Alcohol tracker**
- **Memory Lane** + Memory Lane card on Home
- Insights — **30-day** history on all tiles
- Morning Mindset prompts
- Weekly Goals Summary
- Data export (CSV)

### Premium ($6.99/mo, $5.99/mo annual)
AI + advanced analytics. The expensive stuff.
- **Weekly AI Digest** (insights-ai edge function)
- **Mood Correlations** panel
- **Adaptive habit suggestions** (generate-adaptive-habit-suggestions)
- **Behavioral analysis** page + failure pattern detection
- **AI narratives** (monthly story generation)
- **Discover** AI-personalized tips (vs. generic)
- **Voice reflection** + auto mood tagging
- **Micro-challenges**
- Insights history — **unlimited** + custom date ranges
- Health integrations (Apple Health, Google Fit) sync
- Priority "Contact Support"
- Virtual Pet evolution + advanced personalization (AI tone, persona override, accent color)

### 7-day free trial
Every new user gets full **Premium** access for 7 days post-onboarding (already in `profiles.trial_start`). On expiry → downgrade to Free, preserve data, show a one-time "what changed" sheet.

## 2. Implementation

### Phase A — Plan resolution layer
1. **`src/hooks/usePlan.ts`** — single source of truth. Returns `{ plan: 'free'|'standard'|'premium', isTrialing, trialDaysLeft, isLoading }`. Reads `subscriptions` table for the current user, falls back to `profiles.trial_start` + `subscription_status` for trial computation, caches in memory.
2. **`src/lib/featureGate.ts`** — `FEATURES` map (key → minimum plan) and `canUse(plan, feature)` helper. Single place to change gating.
3. **`src/lib/planLimits.ts`** — numeric caps for Free (e.g. `MAX_HABITS_FREE = 3`).

### Phase B — UI primitives
4. **`src/components/paywall/PaywallSheet.tsx`** — bottom sheet (vaul) showing the locked feature, the tier required, the 3-tier comparison, and CTA. Accepts `feature` prop so copy is contextual ("Unlock USDA food search with Standard").
5. **`src/components/paywall/LockBadge.tsx`** — small lock chip ("Premium") used on tiles/buttons.
6. **`src/components/paywall/Locked.tsx`** — wrapper that renders children blurred + opens PaywallSheet on tap. Used for whole sections (Weekly Digest, Mood Correlations).
7. **`src/pages/UpgradePage.tsx`** — full upgrade screen with tier comparison, monthly/annual toggle, FAQ, restore purchases. Linked from PaywallSheet and from More → Subscription.

### Phase C — Wire gating into the app
8. **Insights** — Wrap `WeeklyDigestCard` and `MoodCorrelationsCard` in `<Locked feature="ai_insights">`. Limit other insight tiles to last 7 days for Free.
9. **Home / Habits / Goals / Reminders** — On create, check `planLimits` and open PaywallSheet if Free user is at cap. Show "X of 3 used · Upgrade for unlimited" footer.
10. **Logging** — `LogFoodPage` USDA search button → gated for Free. Custom foods + favorites → Standard. Voice reflection button → Premium.
11. **Discover, Behavioral Analysis, Morning Mindset, Memory Lane, Alcohol Tracker, InBody** — Add gates per tier map.
12. **More page** — New "Subscription" row showing current plan, trial countdown (if trialing), "Manage" → UpgradePage.
13. **UserControlCenter** — Persona / AI tone / accent color → Premium gate.

### Phase D — Trial & downgrade UX
14. **Trial banner** — small dismissible chip at top of Home during trial: "Premium trial · 4 days left".
15. **Edge function `subscription-status-check`** (cron daily) — flips `subscriptions.status` to `expired` when `end_date` passed, inserts a one-time notification.
16. **First-load-after-expiry sheet** — explains downgrade, what they keep, what's locked, with upgrade CTA.

### Phase E — Payments (separate ask)
Not in this plan. When ready, recommend Stripe via `recommend_payment_provider` and wire products to the gates above.

## 3. Files

**New:** `src/hooks/usePlan.ts`, `src/lib/featureGate.ts`, `src/lib/planLimits.ts`, `src/components/paywall/PaywallSheet.tsx`, `src/components/paywall/LockBadge.tsx`, `src/components/paywall/Locked.tsx`, `src/pages/UpgradePage.tsx`, `src/components/TrialBanner.tsx`, `supabase/functions/subscription-status-check/index.ts`.

**Edited (gating calls):** `InsightsPage`, `HomePage`, `AddHabitPage`, `JournalGoalsPage`, `AddReminderSheet`, `LogFoodPage`, `LogWorkoutPage`, `DiscoverPage`, `MorePage`, `UserControlCenter`, `App.tsx` (route).

**DB migration:** add `cancelled_at` to `subscriptions`, add `subscription_status_check` cron.

## 4. Open questions for you

1. Are the **3 tiers** (Free / Standard / Premium) right, or do you want just **Free / Premium**? Two tiers is simpler to communicate.
2. The proposed **Free limits** (3 habits, 3 goals, 5 reminders, 10 food entries/day, no USDA, 7-day insight history) — too tight, about right, or too loose?
3. Should AI features (Weekly Digest, Correlations, Discover, Adaptive Suggestions) all be **Premium-only**, or move some to Standard?
4. After trial expires, should users land on **Free** (with limits) or **read-only** until they pay?

Once you answer these I'll lock the tier map and implement Phase A → D in order.