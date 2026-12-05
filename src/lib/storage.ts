import { google } from 'googleapis';
import { Readable } from 'node:stream';
import { createServerSupabase } from './supabase';

export const PREVIEW_BUCKET = 'wedding-previews';

export async function uploadPreview(key: string, body: Uint8Array, contentType: string) {
  const supabase = createServerSupabase();
  if (!supabase) throw new Error('Supabase is not configured');

  const { error } = await supabase.storage
    .from(PREVIEW_BUCKET)
    .upload(key, body, {
      contentType,
      cacheControl: 'public, max-age=31536000, immutable',
      upsert: false,
    });

  if (error) throw error;
  const { data } = supabase.storage.from(PREVIEW_BUCKET).getPublicUrl(key);
  return data.publicUrl;
}

export async function deletePreview(key: string) {
  const supabase = createServerSupabase();
  if (!supabase) return;
  await supabase.storage.from(PREVIEW_BUCKET).remove([key]);
}

function parseEventFolderMap() {
  const raw = process.env.GOOGLE_DRIVE_EVENT_FOLDER_MAP;
  if (!raw) return {} as Record<string, string>;

  try {
    const parsed = JSON.parse(raw) as Record<string, string>;
    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([key, value]) => typeof key === 'string' && key.length > 0 && typeof value === 'string' && value.length > 0,
      ),
    );
  } catch {
    return {} as Record<string, string>;
  }
}

export function resolveDriveFolderId(eventSlug?: string | null) {
  const rootFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || '';
  if (!eventSlug) return rootFolderId || undefined;

  const map = parseEventFolderMap();
  const mapped = map[eventSlug.toLowerCase()];
  return mapped || rootFolderId || undefined;
}

function createDriveClient() {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET || !process.env.GOOGLE_REFRESH_TOKEN) return null;

  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost',
  );
  auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
  return google.drive({ version: 'v3', auth });
}

export async function uploadToDrive(fileName: string, mimeType: string, bytes: Uint8Array, folderId?: string) {
  const drive = createDriveClient();
  if (!drive) return null;

  const result = await drive.files.create({
    requestBody: {
      name: fileName,
      ...(folderId ? { parents: [folderId] } : {}),
    },
    media: {
      mimeType,
      body: Readable.from(bytes),
    },
    fields: 'id, name, webViewLink, webContentLink',
  });

  return result.data.id || null;
}
