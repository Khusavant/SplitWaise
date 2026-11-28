import { createClient } from '@supabase/supabase-js';

// Supabase Live Project: cesdicdxkpvowrqobfnm
const DEFAULT_SUPABASE_URL = 'https://cesdicdxkpvowrqobfnm.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_yxAePqV1-jaduwbr4WV6sQ__I_qlXLk';

export const supabaseUrl =
  (typeof process !== 'undefined' && (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL)) ||
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_URL) ||
  DEFAULT_SUPABASE_URL;

export const supabaseAnonKey =
  (typeof process !== 'undefined' && (process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY)) ||
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_ANON_KEY) ||
  DEFAULT_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export async function checkSupabaseConnection(): Promise<{
  connected: boolean;
  projectRef: string;
  hasTables: boolean;
  error?: string;
}> {
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/health`, {
      headers: {
        apikey: supabaseAnonKey,
      },
    });
    if (!res.ok) {
      return { connected: false, projectRef: 'cesdicdxkpvowrqobfnm', hasTables: false, error: `HTTP ${res.status}` };
    }

    // Check if public.users exists
    const { error } = await supabase.from('users').select('id').limit(1);
    const hasTables = !error || error.code !== 'PGRST205';

    return {
      connected: true,
      projectRef: 'cesdicdxkpvowrqobfnm',
      hasTables,
      error: error && error.code === 'PGRST205' ? 'Tables pending migration in Supabase SQL editor' : undefined,
    };
  } catch (err: any) {
    return { connected: false, projectRef: 'cesdicdxkpvowrqobfnm', hasTables: false, error: err.message };
  }
}