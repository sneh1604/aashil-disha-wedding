import { NextResponse } from 'next/server';

export async function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#F8E5E8"/><stop offset="1" stop-color="#CDA55A"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><circle cx="600" cy="340" r="110" fill="#fff" opacity=".85"/><text x="600" y="370" text-anchor="middle" font-size="120">💍</text><text x="600" y="520" text-anchor="middle" font-family="Georgia" font-size="58" fill="#5A2D3C">Aashil &amp; Disha</text><text x="600" y="580" text-anchor="middle" font-family="Arial" font-size="26" fill="#7B5A66">Wedding moments</text></svg>`;
  return new NextResponse(svg, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=3600' } });
}
