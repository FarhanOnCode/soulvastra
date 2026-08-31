const PLACEHOLDER_URL = 'https://placeholder.supabase.co';
const PLACEHOLDER_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

const MOCK_URLS = new Set([
  'https://mock-project.supabase.co',
  'https://placeholder.supabase.co',
]);

function isUsableKey(key: string) {
  return key.split('.').length === 3 && key !== 'mock-anon-key';
}

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || '';
  const configured = Boolean(url && anonKey && !MOCK_URLS.has(url) && isUsableKey(anonKey));

  return {
    url: configured ? url : PLACEHOLDER_URL,
    anonKey: configured ? anonKey : PLACEHOLDER_ANON_KEY,
    configured,
  };
}
