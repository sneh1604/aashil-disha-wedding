'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import browserImageCompression from 'browser-image-compression';
import { defaultEvents } from '@/lib/config';

function isHeicFile(file: File) {
  return /heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
}

export default function UploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState('');
  const [wish, setWish] = useState('');
  const [event, setEvent] = useState('wedding');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [detail, setDetail] = useState('');

  const previews = useMemo(
    () => files.map((file) => ({
      key: `${file.name}-${file.size}`,
      name: file.name,
      isHeic: isHeicFile(file),
      url: isHeicFile(file) ? null : URL.createObjectURL(file),
      sizeMb: (file.size / (1024 * 1024)).toFixed(2),
    })),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((preview) => {
        if (preview.url) URL.revokeObjectURL(preview.url);
      });
    };
  }, [previews]);

  async function prepareFile(file: File) {
    if (isHeicFile(file)) {
      return file;
    }

    try {
      return await browserImageCompression(file, {
        maxSizeMB: 3,
        maxWidthOrHeight: 2200,
        useWebWorker: true,
        fileType: 'image/jpeg',
        initialQuality: 0.86,
      });
    } catch {
      throw new Error(`${file.name}: Image processing failed. Try another image.`);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setDetail('');
    if (!files.length) {
      setMessage({ type: 'error', text: 'Please choose at least one photo.' });
      return;
    }

    setBusy(true);
    try {
      const selected = files.slice(0, 5);
      const prepared: File[] = [];
      const skipped: string[] = [];

      for (const file of selected) {
        try {
          prepared.push(await prepareFile(file));
        } catch (error) {
          skipped.push(error instanceof Error ? error.message : `${file.name}: Could not be processed.`);
        }
      }

      if (!prepared.length) {
        throw new Error('None of the selected files could be prepared.');
      }

      const form = new FormData();
      if (name.trim()) form.set('uploader_name', name.trim());
      if (wish.trim()) form.set('wish', wish.trim());
      form.set('event', event);
      form.set('upload_id', `${Date.now()}-${crypto.randomUUID()}`);
      prepared.forEach((file) => form.append('photos', file, file.name));

      const response = await fetch('/api/upload', { method: 'POST', body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed');

      setFiles([]);
      setWish('');
      setMessage({
        type: 'success',
        text: `${prepared.length} ${prepared.length === 1 ? 'photo' : 'photos'} shared successfully${skipped.length ? `, ${skipped.length} skipped` : ''}!`,
      });
      if (skipped.length) setDetail(skipped.join(' | '));
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Upload failed. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  function clearSelection() {
    setFiles([]);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <main className="wedding-shell px-4 py-7 sm:py-10">
      <div className="mx-auto w-full max-w-2xl">
        <Link href="/" className="mb-5 inline-flex rounded-full border border-[var(--blush)] bg-white/70 px-4 py-2 text-sm font-bold text-[var(--rose)]">← Back to home</Link>
        <div className="wedding-card rounded-[28px] p-5 sm:p-7">
          <div className="mb-6 rounded-[20px] bg-gradient-to-r from-[#fff4f7] to-[#f8f2e7] px-4 py-5 text-center sm:px-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Instant Wedding Upload</p>
            <h1 className="mt-1 font-heading text-3xl font-bold text-[var(--rose)]">Share a Memory</h1>
            <p className="mt-2 text-sm text-[var(--ink)]/60">Upload up to 5 photos, including HEIC from iPhone.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-bold">Your name <span className="font-normal text-[var(--ink)]/45">(optional)</span></span>
              <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Shah" maxLength={80} />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold">Wedding wish <span className="font-normal text-[var(--ink)]/45">(optional)</span></span>
              <textarea className="field" value={wish} onChange={(e) => setWish(e.target.value)} placeholder="Write something beautiful…" maxLength={300} />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-bold">Event</span>
              <select className="field" value={event} onChange={(e) => setEvent(e.target.value)}>
                {defaultEvents.filter((item) => item.slug !== 'all').map((item) => (
                  <option key={item.slug} value={item.slug}>{item.name}</option>
                ))}
              </select>
            </label>

            <input
              ref={inputRef}
              type="file"
              accept="image/*,.heic,.heif"
              multiple
              className="hidden"
              onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
            />

            <button type="button" onClick={() => inputRef.current?.click()} className="flex min-h-36 w-full flex-col items-center justify-center rounded-[18px] border-2 border-dashed border-[var(--blush)] bg-white/55 px-4 text-center transition hover:bg-white">
              <span className="text-4xl">{files.length ? '✅' : '➕'}</span>
              <span className="mt-2 font-bold text-[var(--rose)]">{files.length ? `${files.length} photo${files.length === 1 ? '' : 's'} selected` : 'Choose or take photos'}</span>
              <span className="mt-1 text-xs text-[var(--ink)]/50">Up to 5 photos · HEIC supported (processed server-side)</span>
            </button>

            {files.length > 0 && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--gold)]">Selected Files</p>
                  <button type="button" onClick={clearSelection} className="text-xs font-bold text-[var(--rose)] underline-offset-2 hover:underline">Clear all</button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {previews.map((preview) => (
                    <figure key={preview.key} className="overflow-hidden rounded-xl border border-[var(--blush)] bg-white">
                      {preview.url ? (
                        <img src={preview.url} alt="Selected photo preview" className="aspect-square w-full object-cover" />
                      ) : (
                        <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-[#f7ecf0] to-[#f8f2e7] px-3 text-center">
                          <p className="text-xs font-bold text-[var(--rose)]">HEIC preview shown after upload</p>
                        </div>
                      )}
                      <figcaption className="truncate px-2 py-1 text-[11px] font-semibold text-[var(--ink)]/65">{preview.name} · {preview.sizeMb} MB</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {message && (
              <div className={`rounded-xl px-4 py-3 text-sm font-bold ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                <p>{message.text}</p>
                {detail && <p className="mt-1 text-xs font-medium">{detail}</p>}
              </div>
            )}

            <button className="primary-button w-full" type="submit" disabled={busy}>{busy ? 'Preparing & sharing…' : 'Share Photos ✨'}</button>
          </form>
        </div>
      </div>
    </main>
  );
}
