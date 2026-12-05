#!/usr/bin/env node

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://127.0.0.1:3000';
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRole) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
  process.exit(1);
}

const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAoMBgQfB2uIAAAAASUVORK5CYII=';
const imageBytes = Buffer.from(pngBase64, 'base64');

async function run() {
  const form = new FormData();
  form.set('uploader_name', 'Smoke Test');
  form.set('wish', 'End-to-end upload verification');
  form.set('event', 'haldi');
  form.set('photos', new Blob([imageBytes], { type: 'image/png' }), 'smoke-test.png');

  const uploadRes = await fetch(`${appUrl}/api/upload`, {
    method: 'POST',
    body: form,
  });

  const uploadJson = await uploadRes.json();
  if (!uploadRes.ok || !uploadJson.success || !uploadJson.photos?.length) {
    console.error('Upload endpoint failed:');
    console.error(JSON.stringify(uploadJson, null, 2));
    process.exit(1);
  }

  const photo = uploadJson.photos[0];
  const photoId = photo.id;

  const dbRes = await fetch(
    `${supabaseUrl}/rest/v1/photos?id=eq.${encodeURIComponent(photoId)}&select=id,drive_file_id,drive_folder_id,preview_url,status,created_at`,
    {
      headers: {
        apikey: serviceRole,
        Authorization: `Bearer ${serviceRole}`,
      },
    },
  );

  const dbJson = await dbRes.json();
  if (!dbRes.ok || !Array.isArray(dbJson) || dbJson.length === 0) {
    console.error('DB row lookup failed:');
    console.error(JSON.stringify(dbJson, null, 2));
    process.exit(1);
  }

  const row = dbJson[0];
  const checks = {
    uploadSuccess: true,
    hasPhotoId: Boolean(photoId),
    hasDriveFileId: Boolean(row.drive_file_id),
    hasPreviewUrl: Boolean(row.preview_url),
    statusPublished: row.status === 'published',
  };

  console.log('SMOKE_TEST_RESULT');
  console.log(
    JSON.stringify(
      {
        checks,
        uploadedPhoto: {
          id: photo.id,
          drive_file_id: photo.drive_file_id,
          drive_folder_id: photo.drive_folder_id,
          preview_url: photo.preview_url,
        },
        dbRow: row,
      },
      null,
      2,
    ),
  );

  if (!checks.hasDriveFileId || !checks.hasPreviewUrl || !checks.statusPublished) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Smoke test crashed:', err?.message || err);
  process.exit(1);
});
