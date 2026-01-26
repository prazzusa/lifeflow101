# App Icons and Splash Screens

This directory contains placeholder files for app icons and splash screens.

## Required Assets for App Store Submission

### iOS App Icons
Place the following icons in `public/icons/`:
- `icon-16x16.png` - Favicon
- `icon-32x32.png` - Favicon
- `icon-72x72.png` - iPad without Retina
- `icon-96x96.png` - Android Chrome
- `icon-128x128.png` - Chrome Web Store
- `icon-144x144.png` - iPad with Retina
- `icon-152x152.png` - iPad with Retina
- `icon-180x180.png` - iPhone 6 Plus (`apple-touch-icon.png`)
- `icon-192x192.png` - Android Chrome
- `icon-384x384.png` - PWA
- `icon-512x512.png` - PWA & App Store

### Android App Icons
Use the same icons above for Android. The icons will be converted to appropriate formats during the build.

### iOS Splash Screens
Place the following splash screens in `public/splash/`:
- `splash-640x1136.png` - iPhone 5/SE
- `splash-750x1334.png` - iPhone 6/7/8
- `splash-1242x2208.png` - iPhone 6/7/8 Plus
- `splash-1125x2436.png` - iPhone X/XS
- `splash-1170x2532.png` - iPhone 12/13/14
- `splash-1284x2778.png` - iPhone 12/13/14 Plus

## Design Guidelines

### App Icon Design
- Use the GOALS360 brand colors: Primary (#6D5DF6), Accent (#4F8BFF)
- Dark background (#0a0a1a) for consistency
- Clean, simple design that works at all sizes
- No text - the icon should be recognizable without words

### Splash Screen Design
- Full bleed with brand gradient
- Centered logo
- Background: #0a0a1a
- Keep important content in the center safe area

## Generating Icons

You can use tools like:
- [App Icon Generator](https://appicon.co/)
- [PWA Asset Generator](https://github.com/nicholasmartin/pwa-asset-generator)
- [Figma App Icon Templates](https://www.figma.com/community/file/824894885634084049)

## After Adding Icons

1. Run `npm run build` to rebuild the web app
2. Run `npx cap sync` to sync assets to native projects
3. Test on device or emulator before submitting to stores
