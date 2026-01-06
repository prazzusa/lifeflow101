# Mobile App Setup Guide

This guide will help you build and run the LifeFlow app on iOS and Android.

## Prerequisites

### iOS Development
- macOS with Xcode installed
- Xcode Command Line Tools
- CocoaPods (will be installed automatically)

### Android Development
- Android Studio installed
- Android SDK configured
- Java Development Kit (JDK)

## Initial Setup

Capacitor has been configured for this project. The native platforms are already added.

## Development Workflow

### 1. Build the Web App

Always build your web app before syncing to native platforms:

```bash
npm run build
```

### 2. Sync to Native Platforms

After building, sync the web assets to native projects:

```bash
npm run cap:sync
```

Or use the combined command:

```bash
npm run cap:build
```

### 3. Open in Native IDEs

**For iOS:**
```bash
npm run cap:open:ios
```

This opens the project in Xcode. You can then:
- Select a simulator or device
- Click the Run button to build and run

**For Android:**
```bash
npm run cap:open:android
```

This opens the project in Android Studio. You can then:
- Select an emulator or device
- Click the Run button to build and run

## Configuration

### App Configuration

The app is configured in `capacitor.config.ts`:
- **App ID**: `com.lifeflow.app`
- **App Name**: `LifeFlow`
- **Web Directory**: `dist`

### OAuth Configuration

For Google OAuth to work on mobile:

1. **Supabase Dashboard**:
   - Go to Authentication → URL Configuration
   - Add redirect URLs:
     - iOS: `com.lifeflow.app://`
     - Android: `com.lifeflow.app://`

2. **Google Cloud Console**:
   - Add authorized redirect URIs:
     - `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
     - `com.lifeflow.app://` (for mobile)

## Building for Production

### iOS

1. Open in Xcode: `npm run cap:open:ios`
2. Select "Any iOS Device" or your device
3. Product → Archive
4. Follow the App Store submission process

### Android

1. Open in Android Studio: `npm run cap:open:android`
2. Build → Generate Signed Bundle / APK
3. Follow the Play Store submission process

## Troubleshooting

### Common Issues

1. **Build errors**: Make sure you've run `npm run build` before syncing
2. **OAuth not working**: Check redirect URLs in Supabase and Google Cloud Console
3. **Plugin errors**: Run `npm run cap:sync` to update plugins

### Updating Capacitor

```bash
npm install @capacitor/core@latest @capacitor/cli@latest
npm install @capacitor/ios@latest @capacitor/android@latest
npm run cap:sync
```

## Available Scripts

- `npm run cap:add:ios` - Add iOS platform
- `npm run cap:add:android` - Add Android platform
- `npm run cap:sync` - Sync web assets to native projects
- `npm run cap:open:ios` - Open iOS project in Xcode
- `npm run cap:open:android` - Open Android project in Android Studio
- `npm run cap:build` - Build web app and sync to native

## Notes

- Always build the web app before syncing
- Native projects are in `ios/` and `android/` directories
- These directories are gitignored - they're generated from the web app
- Make changes in the web app code, not in native projects directly
