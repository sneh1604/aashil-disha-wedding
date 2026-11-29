'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase';
import { defaultEvents, coupleNames } from '@/lib/config';
import type { Photo } from '@/lib/types';

export default function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [event, setEvent] = useState('all');
  const [grid, setGrid] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/photos?event=${encodeURIComponent(event)}&limit=60`);
      const data = await response.json();
      setPhotos(data.photos || []);
    } finally {
      setLoading(false);
    }
  }, [event]);

  useEffect(() => { void loadPhotos(); }, [loadPhotos]);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const channel = supabase
      .channel('published-photo-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'photos', filter: 'status=eq.published' }, () => void loadPhotos())
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'photos' }, () => void loadPhotos())
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [loadPhotos]);

  return (
    <main className="wedding-shell min-h-dvh px-3 py-5 sm:px-6">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-5 flex items-center justify-between gap-3">
          <Link href="/" className="text-sm font-bold text-[var(--rose)]">← Home</Link>
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--gold)]">Live gallery</p>
            <h1 className="font-heading text-xl font-bold text-[var(--rose)] sm:text-2xl">{coupleNames}</h1>
          </div>
          <button onClick={() => setGrid((value) => !value)} className="rounded-xl border border-[var(--blush)] bg-white px-3 py-2 text-sm font-bold text-[var(--rose)]" aria-label="Toggle gallery layout">
            {grid ? 'Feed' : 'Grid'}
          </button>
        </header>

        <nav className="mb-5 flex gap-2 overflow-x-auto pb-1" aria-label="Event filters">
          {defaultEvents.map((item) => (
            <button key={item.slug} onClick={() => setEvent(item.slug)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${event === item.slug ? 'bg-[var(--rose)] text-white' : 'border border-[var(--blush)] bg-white text-[var(--ink)]'}`}>
              {item.name}
            </button>
          ))}
        </nav>

        {loading ? (
          <div className="grid place-items-center py-24 text-sm text-[var(--ink)]/55">Loading beautiful moments…</div>
        ) : photos.length === 0 ? (
          <div className="wedding-card mx-auto max-w-md rounded-[24px] px-6 py-16 text-center">
            <div className="mb-4 text-5xl">📷</div>
            <h2 className="font-heading text-2xl font-bold text-[var(--rose)]">The gallery is ready</h2>
            <p className="mt-2 text-sm text-[var(--ink)]/60">Photos shared by guests will appear here live.</p>
            <Link href="/upload" className="primary-button mt-6 w-full">Share the first photo</Link>
          </div>
        ) : grid ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => <PhotoCard key={photo.id} photo={photo} compact />)}
          </div>
        ) : (
          <div className="photo-columns">
            {photos.map((photo) => <PhotoCard key={photo.id} photo={photo} />)}
          </div>
        )}
      </div>
    </main>
  );
}

function PhotoCard({ photo, compact = false }: { photo: Photo; compact?: boolean }) {
  return (
    <article className={`photo-card wedding-card overflow-hidden ${compact ? 'rounded-xl' : 'rounded-[20px]'}`}>
      <img src={photo.r2_public_url} alt={photo.wish || `Photo shared by ${photo.uploader_name || 'a guest'}`} className={`w-full object-cover ${compact ? 'aspect-square' : ''}`} loading="lazy" />
      {!compact && (photo.wish || photo.uploader_name) && (
        <div className="px-4 py-3">
          {photo.wish && <p className="font-heading text-[15px] italic text-[var(--ink)]">“{photo.wish}”</p>}
          {photo.uploader_name && <p className="mt-2 text-xs font-bold text-[var(--rose)]">— {photo.uploader_name}</p>}
        </div>
      )}
    </article>
  );
}
