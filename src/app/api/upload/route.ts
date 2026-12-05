import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase';
import { resolveDriveFolderId, uploadPreview, uploadToDrive } from '@/lib/storage';

const schema = z.object({
  uploader_name: z.string().trim().max(80).optional(),
  wish: z.string().trim().max(300).optional(),
  event: z.string().trim().max(40).optional(),
  upload_id: z.string().trim().min(8).max(100).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const parsed = schema.safeParse({
      uploader_name: form.get('uploader_name')?.toString(),
      wish: form.get('wish')?.toString(),
      event: form.get('event')?.toString(),
      upload_id: form.get('upload_id')?.toString(),
    });

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid upload' }, { status: 400 });
    }

    const files = form.getAll('photos').filter((item): item is File => item instanceof File);
    if (!files.length) return NextResponse.json({ error: 'Please choose at least one photo.' }, { status: 400 });
    if (files.length > 5) return NextResponse.json({ error: 'Upload up to 5 photos at a time.' }, { status: 400 });

    const supabase = createServerSupabase();
    const uploadId = parsed.data.upload_id || randomUUID();
    const saved = [];

    for (const file of files) {
      if (file.size > 25 * 1024 * 1024) {
        return NextResponse.json({ error: `${file.name} is larger than 25 MB.` }, { status: 413 });
      }

      const source = Buffer.from(await file.arrayBuffer());
      let width: number | null = null;
      let height: number | null = null;
      let webp: Buffer;
      const looksHeic = /heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);

      try {
        const transformer = sharp(source, { failOn: 'none' }).rotate();
        const metadata = await transformer.metadata();
        width = metadata.width || null;
        height = metadata.height || null;
        webp = await transformer
          .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer();
      } catch {
        if (!looksHeic) {
          return NextResponse.json({ error: `${file.name} could not be read as an image.` }, { status: 415 });
        }

        const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1066" viewBox="0 0 1600 1066"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f8e5e8"/><stop offset="1" stop-color="#cda55a"/></linearGradient></defs><rect width="1600" height="1066" fill="url(#g)"/><rect x="160" y="160" width="1280" height="746" rx="34" fill="#ffffff" fill-opacity="0.85"/><text x="800" y="500" text-anchor="middle" font-family="Arial" font-size="64" fill="#5a2d3c">HEIC Upload Saved</text><text x="800" y="580" text-anchor="middle" font-family="Arial" font-size="34" fill="#7b5a66">Preview unavailable for this file on current host</text></svg>`;
        webp = await sharp(Buffer.from(fallbackSvg)).webp({ quality: 90 }).toBuffer();
        width = 1600;
        height = 1066;
      }

      const id = randomUUID();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const previewKey = `photos/${parsed.data.event || 'all'}/${id}/display.webp`;
      const previewUrl = await uploadPreview(previewKey, webp, 'image/webp');

      let eventId: string | null = null;
      const driveFolderId = resolveDriveFolderId(parsed.data.event);

      if (supabase && parsed.data.event) {
        const { data: event } = await supabase
          .from('events')
          .select('id')
          .eq('slug', parsed.data.event)
          .maybeSingle();
        eventId = event?.id || null;
      }

      const driveFileId = await uploadToDrive(safeName, file.type || 'application/octet-stream', source, driveFolderId);

      const photo = {
        id,
        event_id: eventId,
        uploader_name: parsed.data.uploader_name || null,
        wish: parsed.data.wish || null,
        original_name: file.name,
        mime_type: file.type || 'application/octet-stream',
        byte_size: file.size,
        width,
        height,
        preview_key: previewKey,
        preview_url: previewUrl,
        drive_file_id: driveFileId,
        drive_folder_id: driveFolderId || null,
        status: 'published',
        reaction_count: 0,
        upload_id: uploadId,
        created_at: new Date().toISOString(),
      };

      if (supabase) {
        const { error } = await supabase.from('photos').insert(photo);
        if (error) throw error;
      }

      saved.push(photo);
    }

    return NextResponse.json({ success: true, photos: saved, upload_id: uploadId });
  } catch (error) {
    console.error('Upload failed:', error);
    return NextResponse.json({ error: 'Upload could not be completed. Please try again.' }, { status: 500 });
  }
}
