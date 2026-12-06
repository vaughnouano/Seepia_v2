import { createBrowserClient } from "@supabase/ssr";

function getPublishableKey(): string | null {
  const candidates = [
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  ];
  for (const key of candidates) {
    if (key && !key.includes("your-anon-key") && !key.includes("your-publishable-key")) {
      return key;
    }
  }
  return null;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getPublishableKey();
  if (!url || !key) return false;
  if (url.includes("your-project-id")) return false;
  return url.startsWith("http");
}

export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getPublishableKey();
  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured.");
  }
  return createBrowserClient(url, key);
}
