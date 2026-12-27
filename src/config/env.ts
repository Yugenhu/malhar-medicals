export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  supabasePublishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined,
  siteUrl: (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://malhar-medicals.eatoniainfotech.workers.dev',
};

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && env.supabaseUrl.startsWith('https://') && env.supabasePublishableKey
);
