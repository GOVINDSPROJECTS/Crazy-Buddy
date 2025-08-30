# Crazy-Buddy

Backend: Node.js + Express + MongoDB (Atlas) with auth, profiles, groups, messages, media upload, sockets, and push hooks. Mobile: React Native CLI scaffold in `mobile/`.

## 1) Prerequisites
- Node.js 20+
- MongoDB Atlas cluster
- Optional: Firebase Cloud Messaging (push), SMTP, Sentry

## 2) Environment variables
Set these before running (do not commit secrets):

```
# required
export JWT_SECRET="$(openssl rand -hex 32)"
export REFRESH_TOKEN_SECRET="$(openssl rand -hex 32)"
export MONGODB_URI="mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority&appName=CrazyBuddy"

# optional
export FCM_SERVER_KEY="<your-fcm-server-key>"
export SMTP_HOST="smtp.example.com"
export SMTP_PORT=587
export SMTP_USER="user@example.com"
export SMTP_PASS="your-password"
export MAIL_FROM="Crazy Buddy <noreply@your-domain.com>"
export APP_BASE_URL="https://your-app-domain.com"
export SENTRY_DSN="https://<key>@oXXXX.ingest.sentry.io/XXXX"
```

## 3) Install & run backend
```
npm install
npm start
```
- Health: GET http://localhost:3000/api/health
- Static test page: http://localhost:3000/test.html

## 4) Auth API
- POST /api/auth/register { email, name, password }
- POST /api/auth/login { email, password }
- POST /api/auth/token/refresh { refreshToken }
- POST /api/auth/logout { refreshToken }
- GET  /api/auth/me (Bearer token)
Password reset:
- POST /api/password/forgot { email }
- POST /api/password/reset { token, password }

## 5) Profiles
- GET  /api/profile/me
- PUT  /api/profile/me { username?, name?, publicKey?, avatarUrl? }
- POST /api/profile/me/avatar (multipart `file`)

## 6) Users, Groups, Messages
- GET  /api/users/search?q=text
- POST /api/groups { name, members: [userId], keyEnvelopes: [{ user, encKey }] }
- GET  /api/groups/:id
- GET  /api/messages/dm/:peerId?limit=50&before=<iso>
- POST /api/messages/dm { peerId, ciphertext, nonce, contentType?, mediaUrl? }

Realtime (Socket.io, send auth token via handshake `auth.token`):
- Emit `dm:send` { toUserId, ciphertext, nonce, contentType?, mediaUrl? }
- Listen `dm:recv` { id, chatId, from, ciphertext, nonce, contentType, mediaUrl, createdAt }

Note: server stores ciphertext + nonce only; client must encrypt/decrypt (Signal/libsignal planned) and encrypt media (AES‑GCM) before upload.

## 7) Media upload
- POST /api/media/upload (multipart `file`) -> { url }
For production use S3/R2 and signed URLs.

## 8) Push notifications (FCM)
- POST /api/devices/register { token, platform: 'ios'|'android', deviceId? }
- POST /api/devices/unregister { token }
DM sends will trigger push when FCM_SERVER_KEY is set.

## 9) Sentry & rate limits
- Optional DSN enables error middleware; auth/password routes are rate limited.

## 10) React Native (CLI) setup
Create the app locally with TypeScript template:
```
npx react-native init CrazyBuddy --template react-native-template-typescript
```
Copy our scaffold:
- Copy `mobile/src` -> your `CrazyBuddy/src`
- Merge `mobile/package.json` dependencies and install
- Copy `mobile/app.json` display name if desired
- Set API: edit `src/config.ts` (API_BASE_URL)

Install and run:
```
npm install
npx pod-install ios   # macOS for iOS
npm run android       # or: npm run ios
```
FCM: add `google-services.json` (android/app/) and `GoogleService-Info.plist` (ios/) and integrate @react-native-firebase/messaging, then call `/api/devices/register`.

## 11) Production checklist
- Rotate Atlas user password; restrict IP allowlist
- Move uploads to S3/R2; HTTPS front door; enable Sentry
- Backups/alerts; CI/CD

## 12) Quick curl
```
curl -s http://localhost:3000/api/auth/register -H 'Content-Type: application/json' \
  -d '{"email":"u1@example.com","name":"U1","password":"Passw0rd123!"}'
```
