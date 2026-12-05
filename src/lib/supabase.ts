import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let browserClient: ReturnType<typeof createClient> | null = null;

export function isSupabaseConfigured() {
  return Boolean(url && publishableKey);
}

export function createBrowserSupabase() {
  if (!url || !publishableKey) return null;
  if (browserClient) return browserClient;

  browserClient = createClient(url, publishableKey, {
    realtime: { params: { eventsPerSecond: 10 } },
  });

  return browserClient;
}

export function createServerSupabase() {
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const usableServiceRole = serviceRole && /^sb_secret_/.test(serviceRole) ? serviceRole : null;
  const key = usableServiceRole || publishableKey;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
