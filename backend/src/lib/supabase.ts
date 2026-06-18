import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, features } from '../config/env.js';

const adminClient: SupabaseClient | null = features.supabaseAdmin
  ? createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

const verifyClient = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export function getAdminClient(): SupabaseClient {
  if (!adminClient) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is not set — backend cannot perform admin DB operations.',
    );
  }
  return adminClient;
}

export function getUserClient(userJwt: string): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${userJwt}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getDbClient(userJwt: string): SupabaseClient {
  return adminClient ?? getUserClient(userJwt);
}

export async function verifyJwt(token: string) {
  const { data, error } = await verifyClient.auth.getUser(token);
  if (error || !data.user) {
    return { ok: false as const, error: error?.message ?? 'Invalid token' };
  }
  return { ok: true as const, user: data.user };
}
