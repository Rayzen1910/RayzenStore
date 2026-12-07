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

const REST_TIMEOUT_MS = 8000;
const STORAGE_TIMEOUT_MS = 60000;

function fetchWithTimeout(input, init = {}) {
  const url = typeof input === 'string' ? input : input?.url || '';
  const timeoutMs = url.includes('/storage/v1/')
    ? STORAGE_TIMEOUT_MS
    : REST_TIMEOUT_MS;

  const controller = new AbortController();
  const upstreamSignal = init?.signal;

  const onUpstreamAbort = () => controller.abort();
  if (upstreamSignal) {
    if (upstreamSignal.aborted) {
      controller.abort();
    } else {
      upstreamSignal.addEventListener('abort', onUpstreamAbort, { once: true });
    }
  }

  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return fetch(input, { ...init, signal: controller.signal }).finally(() => {
    clearTimeout(timer);
    if (upstreamSignal) {
      upstreamSignal.removeEventListener('abort', onUpstreamAbort);
    }
  });
}

export const STORAGE_BUCKET = 'rayzenstore';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      global: { fetch: fetchWithTimeout },
    })
  : null;
