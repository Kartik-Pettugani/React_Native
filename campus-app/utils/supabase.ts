import { createClient } from '@supabase/supabase-js';

function createCatalogueClient() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim();

  if (!url || !key?.startsWith('sb_publishable_')) return null;

  try {
    return createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  } catch {
    // An invalid project URL must not prevent the app from opening.
    return null;
  }
}

export const supabase = createCatalogueClient();
