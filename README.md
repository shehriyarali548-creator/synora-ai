# SYNORA AI

A starter monorepo for SYNORA AI: a responsive web app, an Expo iPhone app, and a shared Node.js API.

## Included in this first build

- SYNORA dark interface with animated purple/blue infinity mark
- Responsive web chat with conversation history in browser storage
- New chat, chat history, theme toggle, model label, prompt suggestions
- Text chat connected to Gemini through the backend
- Upload support for images, PDFs, DOCX, and text/code files (API side)
- Expo mobile chat starter connected to the same API
- Environment-based API key handling (the key stays on the server)

## Important

This is the first runnable foundation, not a claim that every ChatGPT feature is already implemented. Voice, image generation, web search, subscriptions, cloud sync, and production-grade account management need separate provider integrations and setup. The interface includes a few entry points that can be expanded in later phases.

## Requirements

- Node.js 20+
- A Gemini API key
- For iPhone app development: Expo Go on your iPhone and the Expo CLI

## 1. Configure the API

From the project root:

```bash
cd apps/api
cp .env.example .env
```

If `.env.example` is not present in that folder, create `apps/api/.env` with:

```env
GEMINI_API_KEY=your_real_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=4000
```

Never put the API key in the web or mobile app.

## 2. Install dependencies

From the project root:

```bash
npm install
```

## 3. Start the backend

```bash
npm run dev:api
```

API health check: http://localhost:4000/api/health

## 4. Start the web app

In another terminal:

```bash
npm run dev:web
```

Open http://localhost:3000

Set `NEXT_PUBLIC_API_URL` in `apps/web/.env.local` if your API is hosted elsewhere, for example:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## 5. Start the iPhone app

In another terminal:

```bash
npm run dev:mobile
```

Install Expo Go on your iPhone and scan the QR code. For a physical iPhone, set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` to your computer's LAN IP or deployed API URL, e.g. `http://192.168.1.10:4000`.

## Deployment

- Deploy `apps/api` as a Node.js service and set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `PORT`.
- Deploy `apps/web` as a Next.js app and set `NEXT_PUBLIC_API_URL` to the deployed API URL.
- Build the iPhone app with EAS after configuring the API URL and app identifiers.

## Security / production checklist

Before public launch, add authentication, per-user server-side chat storage, rate limiting, usage quotas, request validation, abuse protection, privacy policy, terms, and secure file scanning. Do not expose secrets in client-side environment variables.
