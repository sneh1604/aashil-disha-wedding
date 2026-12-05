#!/usr/bin/env node

const { google } = require('googleapis');
const { Readable } = require('node:stream');

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
const rootFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID;

if (!clientId || !clientSecret || !refreshToken) {
  console.error('Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REFRESH_TOKEN in environment.');
  console.error('Run with: node --env-file=.env.local scripts/google-drive-verify.js');
  process.exit(1);
}

const auth = new google.auth.OAuth2(clientId, clientSecret);
auth.setCredentials({ refresh_token: refreshToken });
const drive = google.drive({ version: 'v3', auth });

async function main() {
  const query = rootFolderId
    ? `'${rootFolderId}' in parents and trashed = false`
    : 'trashed = false';

  const list = await drive.files.list({
    q: query,
    pageSize: 10,
    fields: 'files(id, name, mimeType)',
    orderBy: 'createdTime desc',
  });

  console.log('Drive access OK. Sample files/folders:');
  for (const file of list.data.files || []) {
    console.log(`- ${file.name} (${file.id}) [${file.mimeType}]`);
  }

  const test = await drive.files.create({
    requestBody: {
      name: `drive-verify-${Date.now()}.txt`,
      mimeType: 'text/plain',
      ...(rootFolderId ? { parents: [rootFolderId] } : {}),
    },
    media: {
      mimeType: 'text/plain',
      body: Readable.from(Buffer.from('google drive verify ok')),
    },
    fields: 'id,name',
  });

  console.log('Created verify file:', test.data.name, test.data.id);
}

main().catch((err) => {
  console.error('Drive verification failed:', err.message || err);
  process.exit(1);
});
