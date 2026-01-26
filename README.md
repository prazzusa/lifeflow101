# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

## Feature Additions

- Adaptive habit suggestions powered by `generate-adaptive-habit-suggestions` (edge function) with persona + completion signals.
- Health integrations (Google Fit demo flow) storing OAuth tokens in `integration_tokens`.
- Imported health data stored in `imported_activities` and surfaced in the Daily Snapshot.
- Gamified badges with `badges`/`user_badges` tables and the `award-badges` job.
- Goal progress auto-updates via `update-goal-progress` with risk status hints.
- Behavioural analysis (miss patterns) via `analyze-failure-patterns`.
- Monthly narratives via `generate-narrative` stored in `narratives`.
- Notification hub with unread counts, filtering, and micro-challenges via `notifications`.
- User control center with virtual pet, personalization, and quick reflections.

## Supabase Migrations

- New tables: `habit_suggestions`, `badges`, `user_badges`, `goals`, `narratives`,
  `integration_tokens`, `imported_activities`, `habit_events`.
- Enums: `suggestion_source_model`, `habit_event_type`.

## Edge Functions

- `generate-adaptive-habit-suggestions`
- `award-badges`
- `update-goal-progress`
- `analyze-failure-patterns`
- `generate-narrative`
- `import-health-data` (demo importer; replace with provider API calls)
- `generate-micro-challenge`
- `fetch-weather-alerts`
- `pet-update`

## Environment Variables

- `SUPABASE_URL`, `SUPABASE_ANON_KEY`
- `LOVABLE_API_KEY` (for narratives + discover content)
- `EDAMAM_APP_ID`, `EDAMAM_APP_KEY` (optional nutrition search)
- `WEATHER_API_KEY` (optional weather alerts)

## HealthKit setup

- Run `npm run cap:add:ios` if you have not added the iOS project yet.
- In Xcode, confirm the App target has the HealthKit capability enabled.
- Ensure `App.entitlements` is present and includes `com.apple.developer.healthkit`.
- Review `Info.plist` for `NSHealthShareUsageDescription` and `NSHealthUpdateUsageDescription`.
- Provide a clear in-app disclosure and link to the privacy policy before requesting permissions.

## Troubleshooting

- HealthKit toggle does nothing: confirm you are running on an iOS device (not Android/web).
- Permission prompt not showing: verify the HealthKit capability and entitlements are set.
- Steps return empty: check Apple Health has data for the date range and the user granted access.