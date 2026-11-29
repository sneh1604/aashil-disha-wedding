export const coupleNames = process.env.NEXT_PUBLIC_COUPLE_NAMES || 'Aashil & Disha';
export const weddingDate = process.env.NEXT_PUBLIC_WEDDING_DATE || '2026-12-20';

export const defaultEvents = [
  { id: 'all', slug: 'all', name: 'All', sort_order: 0 },
  { id: 'haldi', slug: 'haldi', name: 'Haldi', sort_order: 10 },
  { id: 'mehendi', slug: 'mehendi', name: 'Mehendi', sort_order: 20 },
  { id: 'sangeet', slug: 'sangeet', name: 'Sangeet', sort_order: 30 },
  { id: 'wedding', slug: 'wedding', name: 'Wedding', sort_order: 40 },
  { id: 'reception', slug: 'reception', name: 'Reception', sort_order: 50 },
];
