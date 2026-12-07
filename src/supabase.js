import { createClient } from '@supabase/supabase-js';

function normalizeSupabaseUrl(raw) {
  let cleaned = (raw || '').trim().replace(/^["']|["']$/g, '');
  if (!cleaned) return '';
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }
  try {
    const parsed = new URL(cleaned);
    const dashboardMatch = parsed.pathname.match(/^\/dashboard\/project\/([a-z0-9]+)/i);
    if (parsed.hostname === 'supabase.com' && dashboardMatch) {
      return `https://${dashboardMatch[1]}.supabase.co`;
    }
    return parsed.origin;
  } catch {
    return cleaned.replace(/\/+$/, '');
  }
}

const supabaseUrl = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '')
  .trim()
  .replace(/^["']|["']$/g, '');

export const STORAGE_BUCKET = 'rayzenstore';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
