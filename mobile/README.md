# CrazyBuddy Mobile (React Native CLI)

This folder contains a reusable `src/` scaffold (navigation, auth screens, API client, token storage). Use it with the React Native CLI TypeScript template.

## Create the RN app
```
npx react-native init CrazyBuddy --template react-native-template-typescript
```

## Copy and install
- Copy this repo's `mobile/src` into your new `CrazyBuddy/src` (replace existing src)
- Merge `mobile/package.json` dependencies into your app and install
- Optionally copy `mobile/app.json` display name ("Crazy-Buddy")

```
# inside your RN app root
npm install
npx pod-install ios   # required for iOS on macOS
```

## Configure API
Edit `src/config.ts`:
```
export const API_BASE_URL = "http://YOUR_BACKEND_HOST:3000";
```
Ensure your device/emulator can reach the backend host.

## Run
```
npm run android
# or
npm run ios
```

## Push (FCM)
- Add `android/app/google-services.json` and `ios/GoogleService-Info.plist`
- Install and configure `@react-native-firebase/messaging`
- On token receipt, POST to backend `/api/devices/register { token, platform, deviceId? }`

## Next
- Wire Socket.io client for realtime chat
- Add libsignal-based E2EE before sending messages/media
