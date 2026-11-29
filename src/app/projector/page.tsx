'use client';

import { useCallback, useEffect, useState } from 'react';
import { createBrowserSupabase } from '@/lib/supabase';
import type { Photo } from '@/lib/types';

export default function ProjectorPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [intervalSeconds, setIntervalSeconds] = useState(7);

  const load = useCallback(async () => {
    const response = await fetch('/api/photos?event=all&limit=100');
    const data = await response.json();
    setPhotos((data.photos || []) as Photo[]);
  }, []);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const channel = supabase.channel('projector-feed').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'photos', filter: 'status=eq.published' }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [load]);

  useEffect(() => {
    if (paused || photos.length < 2) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % photos.length), intervalSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [paused, photos.length, intervalSeconds]);

  const photo = photos[index];

  async function toggleFullscreen() {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  }

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#24151b] text-white">
      {photo ? (
        <>
          <img key={photo.id} src={photo.r2_public_url} alt="Wedding memory" className="absolute inset-0 h-full w-full object-contain animate-[fadeIn_.8s_ease]" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/75 to-transparent" />
          {(photo.wish || photo.uploader_name) && (
            <div className="absolute bottom-10 left-1/2 w-[92%] max-w-3xl -translate-x-1/2 text-center">
              {photo.wish && <p className="font-heading text-2xl font-bold drop-shadow-lg sm:text-4xl">“{photo.wish}”</p>}
              {photo.uploader_name && <p className="mt-3 text-sm font-bold tracking-wide text-[var(--blush)] sm:text-lg">— {photo.uploader_name}</p>}
            </div>
          )}
        </>
      ) : (
        <div className="grid h-full place-items-center text-center">
          <div>
            <div className="mb-5 text-7xl">🌸</div>
            <h1 className="font-heading text-5xl font-bold text-[var(--blush)]">Aashil & Disha</h1>
            <p className="mt-4 text-lg text-white/70">Waiting for beautiful memories…</p>
          </div>
        </div>
      )}

      <div className="absolute right-4 top-4 flex gap-2 rounded-xl bg-black/35 p-2 opacity-0 backdrop-blur transition-opacity hover:opacity-100 focus-within:opacity-100">
        <button onClick={() => setPaused((value) => !value)} className="rounded-lg px-3 py-2 text-sm font-bold">{paused ? 'Play' : 'Pause'}</button>
        <button onClick={() => setIntervalSeconds((value) => value === 7 ? 5 : value === 5 ? 10 : 7)} className="rounded-lg px-3 py-2 text-sm font-bold">{intervalSeconds}s</button>
        <button onClick={toggleFullscreen} className="rounded-lg px-3 py-2 text-sm font-bold">Full screen</button>
      </div>
    </main>
  );
}
