# Deployment notes

1. Deploy `apps/api` first as a Node.js service. Root directory: `apps/api`. Build/install command: `npm install`. Start command: `npm start`. Set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `PORT`.
2. Deploy `apps/web` as a Next.js service. Root directory: `apps/web`. Set `NEXT_PUBLIC_API_URL` to the public API URL before building.
3. Mobile: set `EXPO_PUBLIC_API_URL` to the deployed API URL, then use Expo/EAS to build the iOS app. App Store publication requires an Apple Developer account and review.
4. Configure CORS allow-list, auth, database-backed chat storage, rate limiting, billing, and privacy/legal pages before public production use.
