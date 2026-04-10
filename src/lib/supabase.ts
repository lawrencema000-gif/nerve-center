import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient<Database>(url, key);
}

let _supabase: ReturnType<typeof getSupabaseClient> | null = null;

export function getSupabase() {
  if (!_supabase) _supabase = getSupabaseClient();
  return _supabase;
}
