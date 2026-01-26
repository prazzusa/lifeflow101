# Mobile App Setup & App Store Deployment Guide

This guide covers building, testing, and deploying the GOALS360 app to iOS App Store and Google Play Store.

## Prerequisites

### iOS Development (macOS only)
- macOS with Xcode 15+ installed
- Xcode Command Line Tools (`xcode-select --install`)
- CocoaPods (`sudo gem install cocoapods`)
- Apple Developer Account ($99/year)

### Android Development
- Android Studio (latest stable)
- Android SDK (API 33+)
- Java Development Kit (JDK 17+)
- Google Play Developer Account ($25 one-time)

## Initial Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Build the web app:**
   ```bash
   npm run build
   ```

3. **Add native platforms:**
   ```bash
   npx cap add ios
   npx cap add android
   ```

4. **Sync web assets to native projects:**
   ```bash
   npx cap sync
   ```

## Development Workflow

### Build and Sync
```bash
# Build web app
npm run build

# Sync to native platforms
npx cap sync

# Or combine both
npm run cap:build
```

### Open in Native IDEs

**For iOS:**
```bash
npx cap open ios
```

**For Android:**
```bash
npx cap open android
```

### Live Reload (Development)

For development with live reload, enable the server URL in `capacitor.config.ts`:

```typescript
server: {
  url: 'https://fb3c7d1b-8160-4958-a28c-b3af56a9dcdc.lovableproject.com?forceHideBadge=true',
  cleartext: true,
},
```

**Important:** Remove or comment out the `url` for production builds!

## Production Build Checklist

### 1. Pre-Build Tasks

- [ ] Remove or comment out `server.url` in `capacitor.config.ts`
- [ ] Set `webContentsDebuggingEnabled: false` in Android config
- [ ] Update version numbers in native projects
- [ ] Add all required app icons (see `public/icons/README.md`)
- [ ] Add splash screens (see `public/splash/` directory)
- [ ] Test all features thoroughly

### 2. Build Web App
```bash
npm run build
npx cap sync
```

### 3. App Icons

Generate icons for all required sizes. Use tools like:
- [App Icon Generator](https://appicon.co/)
- [PWA Asset Generator](https://github.com/nicholasmartin/pwa-asset-generator)

Required sizes are listed in `public/icons/README.md`.

## iOS App Store Deployment

### Configure in Xcode

1. Open the project: `npx cap open ios`
2. Select the project in the navigator
3. Under "Signing & Capabilities":
   - Select your Team
   - Ensure "Automatically manage signing" is checked
   - Bundle Identifier: `com.goals360.app`

### App Store Connect Setup

1. Go to [App Store Connect](https://appstoreconnect.apple.com/)
2. Create a new app:
   - Bundle ID: `com.goals360.app`
   - Name: GOALS360
   - Primary Language: English
   - SKU: `goals360-app`

### Required App Store Information

- **App Name:** GOALS360 - Balance Your Life
- **Subtitle:** Track habits, fitness & goals
- **Category:** Health & Fitness (Primary), Lifestyle (Secondary)
- **Age Rating:** 4+ (no objectionable content)
- **Privacy Policy URL:** Link to your privacy policy page
- **Support URL:** Link to your support page

### Screenshots Required

- 6.7" Display (iPhone 14 Pro Max): 1290 x 2796 pixels
- 6.5" Display (iPhone 11 Pro Max): 1242 x 2688 pixels
- 5.5" Display (iPhone 8 Plus): 1242 x 2208 pixels
- iPad Pro (12.9"): 2048 x 2732 pixels

### Build and Archive

1. In Xcode, select "Any iOS Device (arm64)"
2. Product → Archive
3. Click "Distribute App"
4. Select "App Store Connect"
5. Follow the wizard to upload

### TestFlight

1. In App Store Connect, go to TestFlight
2. Add internal or external testers
3. Submit for Beta App Review (external testers)

## Google Play Store Deployment

### Configure in Android Studio

1. Open the project: `npx cap open android`
2. Update `app/build.gradle`:
   ```gradle
   android {
       compileSdkVersion 34
       defaultConfig {
           applicationId "com.goals360.app"
           minSdkVersion 24
           targetSdkVersion 34
           versionCode 1
           versionName "1.0.0"
       }
   }
   ```

### Generate Signed Bundle

1. Build → Generate Signed Bundle / APK
2. Select "Android App Bundle"
3. Create a new keystore or use existing:
   - Key store path: `goals360-release-key.jks`
   - Password: (secure password)
   - Key alias: `goals360`
   - Key password: (secure password)
   - Validity: 25+ years
4. Select "release" build type
5. Click "Finish"

**⚠️ Important:** Back up your keystore file securely! You cannot update your app without it.

### Google Play Console Setup

1. Go to [Google Play Console](https://play.google.com/console/)
2. Create a new app:
   - App name: GOALS360
   - Default language: English
   - App or game: App
   - Free or paid: Free

### Required Store Listing

- **Short description:** Track habits, fitness, and life goals in one beautiful app.
- **Full description:** (detailed app description)
- **Category:** Health & Fitness
- **Tags:** habits, fitness, goals, wellness, health
- **Contact email:** Your support email
- **Privacy policy URL:** Link to your privacy policy

### Graphics Required

- Feature graphic: 1024 x 500 pixels
- App icon: 512 x 512 pixels
- Phone screenshots: Minimum 2, recommended 8
- 7-inch tablet screenshots (optional)
- 10-inch tablet screenshots (optional)

### Release

1. Go to Production → Create new release
2. Upload your `.aab` file
3. Add release notes
4. Submit for review

## OAuth Configuration

### Supabase Dashboard
1. Authentication → URL Configuration
2. Add redirect URLs:
   - iOS: `com.goals360.app://`
   - Android: `com.goals360.app://`
   - Web: `https://goals360.lovable.app/auth`

### Google Cloud Console (for Google Sign-In)
1. Add authorized redirect URIs:
   - `https://bjebskvxwxuaokzbgvoz.supabase.co/auth/v1/callback`
   - `com.goals360.app://` (for mobile)

## Troubleshooting

### Common Issues

1. **Build errors after sync:**
   ```bash
   npm run build
   npx cap sync
   ```

2. **iOS pod issues:**
   ```bash
   cd ios/App
   pod install --repo-update
   cd ../..
   ```

3. **Android Gradle issues:**
   - File → Sync Project with Gradle Files
   - Build → Clean Project

4. **OAuth not working:**
   - Check redirect URLs in Supabase and Google Cloud Console
   - Verify URL schemes in native projects

### Updating the App

```bash
# Pull latest changes
git pull

# Install any new dependencies
npm install

# Build and sync
npm run build
npx cap sync

# Open in IDE and rebuild
npx cap open ios  # or android
```

## App Store Review Guidelines

### Apple App Store

- [ ] App must not crash or have obvious bugs
- [ ] All features must work without issues
- [ ] No placeholder content
- [ ] Privacy policy must be accessible
- [ ] Health-related features include appropriate disclaimers
- [ ] In-app purchases use StoreKit (if applicable)

### Google Play Store

- [ ] App must target latest API level
- [ ] Privacy policy linked in store listing
- [ ] Data safety form completed
- [ ] Content rating questionnaire completed
- [ ] App bundle signed with release key

## Version Management

Update version numbers in:
1. `package.json` - `version` field
2. iOS: Xcode project settings (Version and Build)
3. Android: `app/build.gradle` (versionCode and versionName)

Follow semantic versioning: MAJOR.MINOR.PATCH

## Support

For issues with:
- **Capacitor:** [Capacitor Documentation](https://capacitorjs.com/docs)
- **iOS:** [Apple Developer Documentation](https://developer.apple.com/documentation/)
- **Android:** [Android Developer Documentation](https://developer.android.com/docs)
