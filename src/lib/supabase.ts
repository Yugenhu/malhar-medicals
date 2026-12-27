import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '../config/env';

/**
 * Browser Supabase client using ONLY the public publishable key.
 * NEVER place a service-role or secret key in frontend code.
 */
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(env.supabaseUrl!, env.supabasePublishableKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
        storageKey: 'malhar-medicals-auth',
      },
      realtime: {
        params: { eventsPerSecond: 4 },
      },
    });
  }
  return client;
}

export const supabase = getSupabase();
