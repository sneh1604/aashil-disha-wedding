#!/usr/bin/env node

const { google } = require('googleapis');

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost';
const mode = process.argv[2];

if (mode === 'auth') {
  if (!clientId) {
    console.error('Missing GOOGLE_CLIENT_ID.');
    console.error('Run with: node --env-file=.env.local scripts/google-drive-oauth.js auth');
    process.exit(1);
  }

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret || '', redirectUri);
  const url = oauth2.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['https://www.googleapis.com/auth/drive.file'],
  });

  console.log('Open this URL in your browser and grant access:');
  console.log(url);
  console.log('');
  console.log('After approval, copy the "code" value from the redirect URL and run:');
  console.log('node --env-file=.env.local scripts/google-drive-oauth.js exchange <CODE>');
  process.exit(0);
}

if (mode === 'exchange') {
  if (!clientId || !clientSecret) {
    console.error('Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET.');
    console.error('Run with: node --env-file=.env.local scripts/google-drive-oauth.js exchange <CODE>');
    process.exit(1);
  }

  const oauth2 = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  const code = process.argv[3];
  if (!code) {
    console.error('Missing code. Usage: exchange <CODE>');
    process.exit(1);
  }

  oauth2.getToken(code)
    .then(({ tokens }) => {
      if (!tokens.refresh_token) {
        console.error('No refresh token received.');
        console.error('Retry with a fresh consent and prompt=consent (already enabled).');
        process.exit(1);
      }

      console.log('Refresh token (save as GOOGLE_REFRESH_TOKEN in .env.local):');
      console.log(tokens.refresh_token);
    })
    .catch((err) => {
      console.error('Token exchange failed:', err.message || err);
      process.exit(1);
    });
  return;
}

console.log('Usage:');
console.log('  node --env-file=.env.local scripts/google-drive-oauth.js auth');
console.log('  node --env-file=.env.local scripts/google-drive-oauth.js exchange <CODE>');
process.exit(1);
