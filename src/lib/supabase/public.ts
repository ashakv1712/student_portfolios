import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/** Cookie-free client for public pages. Only reads, and RLS allows public reads. */
export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
