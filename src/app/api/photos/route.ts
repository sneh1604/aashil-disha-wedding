import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const event = request.nextUrl.searchParams.get('event');
  const limit = Math.min(Number(request.nextUrl.searchParams.get('limit') || '30'), 100);
  const supabase = createServerSupabase();

  if (!supabase) {
    return NextResponse.json({ photos: [], configured: false });
  }

  let query = supabase
    .from('photos')
    .select('id,event_id,uploader_name,wish,original_name,mime_type,byte_size,width,height,r2_public_url,status,reaction_count,created_at')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (event && event !== 'all') {
    const { data: eventRow } = await supabase.from('events').select('id').eq('slug', event).maybeSingle();
    if (eventRow?.id) query = query.eq('event_id', eventRow.id);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Photo fetch failed:', error);
    return NextResponse.json({ error: 'Could not load the gallery.' }, { status: 500 });
  }

  return NextResponse.json({ photos: data || [], configured: true }, { headers: { 'Cache-Control': 'no-store' } });
}
