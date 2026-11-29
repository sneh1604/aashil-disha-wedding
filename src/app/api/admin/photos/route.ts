import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const pin = request.headers.get('x-admin-pin');
  if (!process.env.ADMIN_PIN || pin !== process.env.ADMIN_PIN) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServerSupabase();
  if (!supabase) return NextResponse.json({ photos: [], configured: false });
  const { data, error } = await supabase.from('photos').select('*').neq('status', 'deleted').order('created_at', { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: 'Could not load photos' }, { status: 500 });
  return NextResponse.json({ photos: data || [] });
}

export async function PATCH(request: NextRequest) {
  const pin = request.headers.get('x-admin-pin');
  if (!process.env.ADMIN_PIN || pin !== process.env.ADMIN_PIN) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, status } = await request.json();
  if (!id || !['published', 'hidden', 'deleted'].includes(status)) {
    return NextResponse.json({ error: 'Invalid moderation request' }, { status: 400 });
  }

  const supabase = createServerSupabase();
  if (!supabase) return NextResponse.json({ error: 'Supabase is not configured' }, { status: 503 });
  const { error } = await supabase.from('photos').update({ status }).eq('id', id);
  if (error) return NextResponse.json({ error: 'Could not update photo' }, { status: 500 });
  return NextResponse.json({ success: true });
}
