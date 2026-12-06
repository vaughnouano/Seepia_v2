import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function getServerSupabaseUrl(): string | null {
  const candidates = [
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_URL,
  ];
  for (const url of candidates) {
    if (url && !url.includes("your-project-id") && url.startsWith("http")) {
      return url;
    }
  }
  return null;
}

function getServerSupabaseKey(): string | null {
  const candidates = [
    process.env.SUPABASE_SECRET_KEY,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    process.env.SUPABASE_ANON_KEY,
  ];
  for (const key of candidates) {
    if (
      key &&
      !key.includes("your-service-role-key") &&
      !key.includes("your-secret-key") &&
      !key.includes("your-anon-key") &&
      !key.includes("your-publishable-key")
    ) {
      return key;
    }
  }
  return null;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getServerSupabaseUrl() && getServerSupabaseKey());
}

let cachedClient: SupabaseClient | null = null;

export function createSupabaseServerClient(): SupabaseClient {
  if (cachedClient) return cachedClient;
  const url = getServerSupabaseUrl()!;
  const key = getServerSupabaseKey()!;
  cachedClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedClient;
}
