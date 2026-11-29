# Aashil & Disha Wedding Photo App

A mobile-first, QR-code wedding photo-sharing app for Aashil and Disha. Guests do not need accounts or Google login.

## Implemented

- QR-friendly landing page
- HEIC-aware mobile photo upload
- Client-side compression and 5-photo batching
- Event selection: All, Haldi, Mehendi, Sangeet, Wedding, Reception
- Cloudflare R2 display-image storage
- Google Drive original-photo storage
- Supabase photo metadata and live realtime feed
- Feed/grid gallery modes and event filters
- Fullscreen venue slideshow/projector mode
- PIN-protected moderation page
- Supabase migration for events, photos, reactions, reports, and upload batches
- Printable QR generation script

AI selfie search is intentionally not included in this phase.

## 1. Supabase setup

1. Create a Supabase project.
2. Run `supabase/migrations/202611290001_initial_schema.sql` in the Supabase SQL editor or Supabase CLI.
3. Enable Realtime for the `photos` table.
4. Copy the project URL, anonymous key, and service-role key into `.env.local`.

## 2. Cloudflare R2 setup

1. Create an R2 bucket.
2. Create an S3 API credential with read/write access to that bucket.
3. Attach a custom public domain or R2 public bucket hostname.
4. Configure CORS for browser uploads only if browser-direct upload is later enabled. Server uploads used by this app do not require it.

## 3. Google Drive setup

1. Create or select a Google Cloud OAuth application.
2. Enable Google Drive API.
3. Configure a refresh token for the host account.
4. Store OAuth credentials and refresh token only in server environment variables.
5. Create event folders and map them through Drive folder IDs in a future environment update. The initial upload adapter accepts a root/folder ID.

Use least-privilege OAuth scope during setup. The app should not expose guest Drive credentials.

## 4. Environment

Copy `.env.example` to `.env.local`, then fill in real values:

```bash
cp .env.example .env.local
```

Do not commit `.env.local`.

## 5. Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

For production:

```bash
npm run build
npm start
```

## QR codes

Set `NEXT_PUBLIC_APP_URL`, install dependencies, and run:

```bash
node scripts/generate-qr.js
```

This creates high-resolution PNG posters in `public/`.

## Routes

- `/` — QR landing page
- `/upload` — guest photo upload
- `/gallery` — live feed/grid gallery
- `/projector` — fullscreen slideshow
- `/admin` — PIN-protected moderation

## Security notes

- Google OAuth secrets and Supabase service-role keys remain server-only.
- The admin PIN is checked server-side on moderation API requests.
- Replace the example PIN with a long random value.
- R2 public URLs expose display copies; public storage should serve only optimized derivatives.
- Originals remain in Google Drive and should not be linked directly from guest-facing pages.
- Add provider-level WAF/rate limiting before public venue traffic.

## Storage flow

1. The browser converts HEIC and compresses images.
2. The server validates, rotates, and generates WebP previews.
3. WebP previews upload to R2.
4. The original/high-resolution file uploads to Google Drive.
5. Supabase stores metadata and moderation state.
6. Realtime broadcasts approved photo updates to the gallery and projector.
