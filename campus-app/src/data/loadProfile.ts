import type { AuthError, User } from '@supabase/supabase-js';

import { supabase } from '../../utils/supabase';

function profileDetails(user: User) {
  const fullName = user.user_metadata?.full_name;
  const name = typeof fullName === 'string' ? fullName.trim() : '';
  const email = user.email?.trim() || '';
  const words = name.split(/\s+/);
  const initials = name
    ? (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase()
    : email[0]?.toUpperCase() || '?';
  const created = Date.parse(user.created_at);

  return {
    name: name || 'Name unavailable',
    email: email || 'Email unavailable',
    initials,
    joined: Number.isFinite(created)
      ? new Date(created).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
      : 'Date unavailable',
  };
}

export type ProfileResult =
  | { status: 'guest' | 'unconfigured' | 'invalid' | 'unavailable' }
  | { status: 'ready'; details: ReturnType<typeof profileDetails> };

function authFailure(error: AuthError): ProfileResult {
  if (error.name === 'AuthRetryableFetchError' || !error.status || error.status >= 500 || error.status === 429) {
    return { status: 'unavailable' };
  }
  return { status: 'invalid' };
}

export async function loadProfile(): Promise<ProfileResult> {
  if (!supabase) return { status: 'unconfigured' };

  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) return authFailure(sessionError);
    if (!session) return { status: 'guest' };

    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) return authFailure(error);
    if (!user || !user.id || user.id !== session.user.id) return { status: 'invalid' };

    // Only the server-confirmed record supplies the visible profile fields.
    return { status: 'ready', details: profileDetails(user) };
  } catch {
    return { status: 'unavailable' };
  }
}
