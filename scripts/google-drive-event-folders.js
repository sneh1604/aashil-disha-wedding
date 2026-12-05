#!/usr/bin/env node

const { google } = require('googleapis');

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
const rootFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;

if (!clientId || !clientSecret || !refreshToken || !rootFolderId) {
  console.error('Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REFRESH_TOKEN / GOOGLE_DRIVE_ROOT_FOLDER_ID.');
  console.error('Run with: node --env-file=.env.local scripts/google-drive-event-folders.js');
  process.exit(1);
}

const eventSlugs = ['all', 'haldi', 'mehendi', 'sangeet', 'wedding', 'reception'];

const auth = new google.auth.OAuth2(clientId, clientSecret, process.env.GOOGLE_REDIRECT_URI || 'http://localhost');
auth.setCredentials({ refresh_token: refreshToken });
const drive = google.drive({ version: 'v3', auth });

async function findOrCreateFolder(name, parentId) {
  const escaped = name.replace(/'/g, "\\'");
  const query = [
    `name = '${escaped}'`,
    "mimeType = 'application/vnd.google-apps.folder'",
    `'${parentId}' in parents`,
    'trashed = false',
  ].join(' and ');

  const existing = await drive.files.list({
    q: query,
    pageSize: 1,
    fields: 'files(id,name)',
  });

  if (existing.data.files && existing.data.files.length > 0) {
    return existing.data.files[0].id;
  }

  const created = await drive.files.create({
    requestBody: {
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    },
    fields: 'id,name',
  });

  return created.data.id;
}

async function main() {
  const map = {};

  for (const slug of eventSlugs) {
    const folderName = slug.charAt(0).toUpperCase() + slug.slice(1);
    const folderId = await findOrCreateFolder(folderName, rootFolderId);
    map[slug] = folderId;
    console.log(`Mapped ${slug} -> ${folderId}`);
  }

  console.log('');
  console.log('Set this in .env.local as GOOGLE_DRIVE_EVENT_FOLDER_MAP:');
  console.log(JSON.stringify(map));
}

main().catch((err) => {
  console.error('Folder setup failed:', err.message || err);
  process.exit(1);
});
