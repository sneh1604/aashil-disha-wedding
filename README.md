# Aashil & Disha Wedding Photo App

A mobile-first, QR-code wedding photo-sharing app for Aashil and Disha. Guests do not need accounts or Google login.

## Implemented

- QR-friendly landing page
- HEIC-aware mobile photo upload
- Client-side compression and 5-photo batching
- Event selection: All, Haldi, Mehendi, Sangeet, Wedding, Reception
- Supabase Storage display-image previews (bucket: wedding-previews)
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

## 2. Supabase Storage setup

1. Use migration `supabase/migrations/202611290005_wedding_previews_bucket.sql` to create the `wedding-previews` bucket and public read policy.
2. Confirm the bucket exists in Supabase Storage and is public for SELECT.
3. Keep uploads server-side via the app API (no direct browser credential usage).

## 3. Google Drive setup

1. Create or select a Google Cloud OAuth application.
2. Enable Google Drive API.
3. Add `http://localhost` as an authorized redirect URI for the OAuth client.
4. Put `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` into `.env.local`.
5. Generate auth URL:

```bash
npm run drive:auth
```

6. Open the URL, approve access, copy the `code` query value from the redirect URL, then exchange it:

```bash
npm run drive:exchange -- "PASTE_CODE_HERE"
```

7. Copy the printed refresh token into `GOOGLE_REFRESH_TOKEN`.
8. Create one root folder in Google Drive for originals, then set its ID as `GOOGLE_DRIVE_ROOT_FOLDER_ID`.
9. Create/read event subfolders and print a ready JSON map:

```bash
npm run drive:folders
```

10. Copy the printed JSON into `GOOGLE_DRIVE_EVENT_FOLDER_MAP` in `.env.local`.
11. Verify Drive access and test-file creation:

```bash
npm run drive:verify
```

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
- Supabase Storage public URLs expose display copies; serve only optimized derivatives.
- Originals remain in Google Drive and should not be linked directly from guest-facing pages.
- Add provider-level WAF/rate limiting before public venue traffic.

## Storage flow

1. The browser converts HEIC and compresses images.
2. The server validates, rotates, and generates WebP previews.
3. WebP previews upload to Supabase Storage (`wedding-previews`).
4. The original/high-resolution file uploads to Google Drive.
5. Supabase stores metadata and moderation state.
6. Realtime broadcasts approved photo updates to the gallery and projector.
