'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import browserImageCompression from 'browser-image-compression';
import { defaultEvents } from '@/lib/config';

export default function UploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState('');
  const [wish, setWish] = useState('');
  const [event, setEvent] = useState('wedding');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function prepareFile(file: File) {
    const looksHeic = /heic|heif/i.test(file.type) || /\.heic|\.heif/i.test(file.name);
    if (looksHeic) {
      const heic2any = (await import('heic2any')).default;
      const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.88 });
      file = new File([Array.isArray(converted) ? converted[0] : converted], file.name.replace(/\.(heic|heif)$/i, '.jpg'), { type: 'image/jpeg' });
    }

    return browserImageCompression(file, {
      maxSizeMB: 3,
      maxWidthOrHeight: 2200,
      useWebWorker: true,
      fileType: 'image/jpeg',
      initialQuality: 0.86,
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (!files.length) {
      setMessage({ type: 'error', text: 'Please choose at least one photo.' });
      return;
    }

    setBusy(true);
    try {
      const prepared = await Promise.all(files.slice(0, 5).map(prepareFile));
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
      setMessage({ type: 'success', text: `${prepared.length} ${prepared.length === 1 ? 'photo' : 'photos'} shared successfully!` });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Upload failed. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="wedding-shell px-4 py-7 sm:py-10">
      <div className="mx-auto w-full max-w-lg">
        <Link href="/" className="mb-5 inline-flex text-sm font-bold text-[var(--rose)]">← Back to home</Link>
        <div className="wedding-card rounded-[28px] p-5 sm:p-7">
          <div className="mb-6 text-center">
            <div className="mb-2 text-4xl">📸</div>
            <h1 className="font-heading text-3xl font-bold text-[var(--rose)]">Share a Memory</h1>
            <p className="mt-2 text-sm text-[var(--ink)]/60">Add your photos and a little wedding wish.</p>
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

            <button type="button" onClick={() => inputRef.current?.click()} className="flex min-h-36 w-full flex-col items-center justify-center rounded-[18px] border-2 border-dashed border-[var(--blush)] bg-white/55 px-4 text-center">
              <span className="text-4xl">{files.length ? '✅' : '➕'}</span>
              <span className="mt-2 font-bold text-[var(--rose)]">{files.length ? `${files.length} photo${files.length === 1 ? '' : 's'} selected` : 'Choose or take photos'}</span>
              <span className="mt-1 text-xs text-[var(--ink)]/50">Up to 5 photos · HEIC supported</span>
            </button>

            {files.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {files.map((file) => (
                  <img key={`${file.name}-${file.size}`} src={URL.createObjectURL(file)} alt="Selected photo preview" className="aspect-square w-full rounded-xl object-cover" />
                ))}
              </div>
            )}

            {message && (
              <div className={`rounded-xl px-4 py-3 text-sm font-bold ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {message.text}
              </div>
            )}

            <button className="primary-button w-full" type="submit" disabled={busy}>{busy ? 'Preparing & sharing…' : 'Share Photos ✨'}</button>
          </form>
        </div>
      </div>
    </main>
  );
}
