'use client';

import { useState } from 'react';
import type { Photo } from '@/lib/types';

export default function AdminPage() {
  const [pin, setPin] = useState('2601');
  const [showPin, setShowPin] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/admin/photos', { headers: { 'x-admin-pin': pin } });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Unable to sign in');
        setAuthorized(false);
        return;
      }
      setPhotos(data.photos || []);
      setAuthorized(true);
    } finally {
      setLoading(false);
    }
  }

  async function moderate(id: string, status: 'published' | 'hidden' | 'deleted') {
    const response = await fetch('/api/admin/photos', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', 'x-admin-pin': pin },
      body: JSON.stringify({ id, status }),
    });
    if (response.ok) await load();
  }

  if (!authorized) {
    return (
      <main className="wedding-shell grid min-h-dvh place-items-center px-4">
        <form onSubmit={(e) => { e.preventDefault(); void load(); }} className="wedding-card w-full max-w-md rounded-[24px] p-6 sm:p-7">
          <div className="rounded-2xl bg-gradient-to-r from-[#fff4f7] to-[#f8f2e7] px-4 py-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Private host zone</p>
            <h1 className="mt-1 font-heading text-2xl font-bold text-[var(--rose)]">Host Admin</h1>
            <p className="mt-2 text-sm text-[var(--ink)]/60">Enter the wedding host PIN to moderate uploads.</p>
          </div>
          <label className="mt-5 block text-sm font-bold text-[var(--ink)]">Host PIN</label>
          <div className="mt-2 flex gap-2">
            <input
              type={showPin ? 'text' : 'password'}
              className="field"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Host PIN"
              autoFocus
            />
            <button type="button" className="rounded-xl border border-[var(--blush)] bg-white px-3 text-sm font-bold" onClick={() => setShowPin((value) => !value)}>
              {showPin ? 'Hide' : 'Show'}
            </button>
          </div>
          <p className="mt-2 text-xs text-[var(--ink)]/55">Quick test PIN is currently set to 2601.</p>
          {error && <p className="mt-3 text-sm font-bold text-red-700">{error}</p>}
          <button type="submit" className="primary-button mt-4 w-full" disabled={loading}>{loading ? 'Checking…' : 'Open moderation'}</button>
        </form>
      </main>
    );
  }

  return (
    <main className="wedding-shell px-4 py-7">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--gold)]">Host tools</p>
            <h1 className="font-heading text-3xl font-bold text-[var(--rose)]">Photo Moderation</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={() => void load()} className="rounded-xl border border-[var(--blush)] bg-white px-4 py-2 text-sm font-bold">Refresh</button>
            <button onClick={() => setAuthorized(false)} className="rounded-xl border border-[var(--blush)] bg-white px-4 py-2 text-sm font-bold">Lock</button>
          </div>
        </div>

        {photos.length === 0 ? (
          <div className="wedding-card rounded-[24px] py-16 text-center text-[var(--ink)]/55">No uploaded photos yet.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <article key={photo.id} className="wedding-card overflow-hidden rounded-[20px]">
                <img src={photo.preview_url} alt="Uploaded wedding memory" className="aspect-[4/3] w-full object-cover" />
                <div className="p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--rose)]">{photo.uploader_name || 'Anonymous'}</span>
                    <span className={`rounded-full px-2 py-1 text-[11px] font-bold ${photo.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{photo.status}</span>
                  </div>
                  {photo.wish && <p className="mb-4 line-clamp-3 text-sm text-[var(--ink)]/70">{photo.wish}</p>}
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => void moderate(photo.id, photo.status === 'hidden' ? 'published' : 'hidden')} className="rounded-xl border border-[var(--blush)] bg-white px-3 py-2 text-sm font-bold">
                      {photo.status === 'hidden' ? 'Publish' : 'Hide'}
                    </button>
                    <button onClick={() => void moderate(photo.id, 'deleted')} className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700">Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
