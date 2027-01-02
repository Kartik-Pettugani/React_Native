import { createClient } from '@supabase/supabase-js';

import { sessionOptions } from './sessionOptions';

function createCampusStoreClient() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim();

  if (!url || !key?.startsWith('sb_publishable_')) return null;

  try {
    return createClient(url, key, {
      auth: { ...sessionOptions, detectSessionInUrl: false },
    });
  } catch {
    // An invalid project URL must not prevent the app from opening.
    return null;
  }
}

export const supabase = createCampusStoreClient();
