import { supabase, STORAGE_BUCKET, isSupabaseConfigured } from '../supabase';
import { DEFAULT_APPS } from '../data/defaultApp';

const LOCAL_STORAGE_KEY = 'rayzenstore_apps_v1';
const CACHE_STORAGE_KEY = 'rayzenstore_apps_cache_v1';

export function readCachedApps() {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCachedApps(apps) {
  try {
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(apps));
  } catch {
    // Ignore storage quota errors for cache
  }
}

function readLocalApps() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      const seed = JSON.parse(JSON.stringify(DEFAULT_APPS));
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : JSON.parse(JSON.stringify(DEFAULT_APPS));
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_APPS));
  }
}

function writeLocalApps(apps) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(apps));
  } catch (err) {
    throw new Error(
      err?.name === 'QuotaExceededError'
        ? 'Local storage quota exceeded (files too large without Supabase configured).'
        : 'Failed to save to local storage.'
    );
  }
}

function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    developer: row.developer || 'Rayzen Studio',
    category: row.category || 'Games',
    media: Array.isArray(row.media) ? row.media : ['web'],
    vercelUrl: row.vercel_url || '',
    githubUrl: row.github_url || '',
    apkUrl: row.apk_url || '',
    apkSize: row.apk_size || 'Web App',
    version: row.version || '1.0.0',
    iconUrl: row.icon_url || '',
    bannerUrl: row.banner_url || '',
    screenshots: Array.isArray(row.screenshots) ? row.screenshots : [],
    isFeatured: Boolean(row.is_featured),
    description: row.description || '',
    updateNotes: row.update_notes || '',
    updatedAt: row.updated_at || '',
    createdAt: Number(row.created_at) || Date.now(),
  };
}

function toRow(payload) {
  return {
    name: payload.name,
    developer: payload.developer || 'Rayzen Studio',
    category: payload.category || 'Games',
    media: payload.media || ['web'],
    vercel_url: payload.vercelUrl || '',
    github_url: payload.githubUrl || '',
    apk_url: payload.apkUrl || '',
    apk_size: payload.media?.includes('apk')
      ? payload.apkSize || '10.0 MB'
      : 'Web App',
    version: (payload.version || '1.0.0').replace(/^v/i, ''),
    icon_url: payload.iconUrl || '',
    banner_url: payload.bannerUrl || '',
    screenshots: payload.screenshots || [],
    is_featured: Boolean(payload.isFeatured),
    description: payload.description || '',
    ...(payload.includeUpdateFields
      ? {
          update_notes: payload.updateNotes || '',
          updated_at: payload.updatedAt || '',
        }
      : {}),
    created_at: payload.createdAt || Date.now(),
  };
}

export async function fetchApps() {
  if (!isSupabaseConfigured) {
    return readLocalApps();
  }
  const { data, error } = await supabase
    .from('apps')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  const list = (data || []).map(fromRow);
  writeCachedApps(list);
  return list;
}

export async function fetchAppsWithCache() {
  try {
    const apps = await fetchApps();
    return { apps, fromCache: false, error: null };
  } catch (error) {
    const cached = isSupabaseConfigured ? readCachedApps() : [];
    if (cached.length > 0) {
      return { apps: cached, fromCache: true, error };
    }
    return { apps: [], fromCache: false, error };
  }
}

export function formatSupabaseError(err, fallback = 'Unknown error') {
  const msg = String(err?.message || '').trim();
  if (
    err?.name === 'AbortError' ||
    err?.name === 'TimeoutError' ||
    /abort|timed?\s*out/i.test(msg)
  ) {
    return 'Connection timed out — database may be sleeping or offline.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return 'Network error — unable to reach the database.';
  }
  return msg || fallback;
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadFile(file, folder, onProgress) {
  if (!isSupabaseConfigured) {
    if (onProgress) onProgress(100);
    if (file.type.startsWith('image/')) {
      return await fileToDataUrl(file);
    }
    return URL.createObjectURL(file);
  }

  if (onProgress) onProgress(30);
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const filePath = `${folder}/${safeName}`;
  const contentType =
    file.type ||
    (file.name.toLowerCase().endsWith('.apk')
      ? 'application/vnd.android.package-archive'
      : 'application/octet-stream');

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType,
    });

  if (error) throw error;
  if (onProgress) onProgress(100);

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

export async function saveAppRecord(appPayload, existingId = null) {
  const cleanPayload = {
    name: appPayload.name,
    developer: appPayload.developer || 'Rayzen Studio',
    category: appPayload.category || 'Games',
    media: appPayload.media || ['web'],
    vercelUrl: appPayload.vercelUrl || '',
    githubUrl: appPayload.githubUrl || '',
    apkUrl: appPayload.apkUrl || '',
    apkSize: appPayload.media.includes('apk')
      ? appPayload.apkSize || '10.0 MB'
      : 'Web App',
    version: (appPayload.version || '1.0.0').replace(/^v/i, ''),
    iconUrl: appPayload.iconUrl || '',
    bannerUrl: appPayload.bannerUrl || '',
    screenshots: appPayload.screenshots || [],
    isFeatured: Boolean(appPayload.isFeatured),
    description: appPayload.description || '',
    updateNotes: (appPayload.updateNotes || '').trim(),
    updatedAt: (appPayload.updatedAt || '').trim(),
    includeUpdateFields: Boolean(
      appPayload.includeUpdateFields ||
        (appPayload.updateNotes || '').trim() ||
        (appPayload.updatedAt || '').trim()
    ),
    createdAt: appPayload.createdAt || Date.now(),
    isBuiltInDemo: Boolean(appPayload.isBuiltInDemo),
  };

  if (!isSupabaseConfigured) {
    let apps = readLocalApps();
    if (cleanPayload.isFeatured) {
      apps = apps.map((a) =>
        a.category === cleanPayload.category ? { ...a, isFeatured: false } : a
      );
    }
    if (existingId) {
      const updated = apps.map((a) =>
        a.id === existingId ? { ...a, ...cleanPayload, id: existingId } : a
      );
      writeLocalApps(updated);
      return { ...cleanPayload, id: existingId };
    }
    const newId = `${cleanPayload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const created = { ...cleanPayload, id: newId };
    writeLocalApps([created, ...apps]);
    return created;
  }

  if (cleanPayload.isFeatured) {
    const { error: featuredError } = await supabase
      .from('apps')
      .update({ is_featured: false })
      .eq('category', cleanPayload.category);
    if (featuredError) throw featuredError;
  }

  const row = toRow(cleanPayload);
  if (existingId) {
    const { data, error } = await supabase
      .from('apps')
      .update(row)
      .eq('id', existingId)
      .select()
      .single();
    if (error) {
      if (
        (error.code === 'PGRST204' || error.code === '42703') &&
        /update_notes|updated_at/i.test(error.message || '')
      ) {
        throw new Error(
          'Kolom update_notes/updated_at belum ada di Supabase. Jalankan ulang ALTER TABLE di SQL Editor.'
        );
      }
      throw error;
    }
    return fromRow(data);
  }

  const { data, error } = await supabase
    .from('apps')
    .insert(row)
    .select()
    .single();
  if (error) {
    if (
      (error.code === 'PGRST204' || error.code === '42703') &&
      /update_notes|updated_at/i.test(error.message || '')
    ) {
      throw new Error(
        'Kolom update_notes/updated_at belum ada di Supabase. Jalankan ulang ALTER TABLE di SQL Editor.'
      );
    }
    throw error;
  }
  return fromRow(data);
}

function extractStoragePath(url) {
  if (!url) return null;
  const marker = `/object/public/${STORAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx < 0) return null;
  return decodeURIComponent(url.slice(idx + marker.length).split('?')[0]);
}

export async function deleteAppRecord(app) {
  if (!isSupabaseConfigured) {
    const next = readLocalApps().filter((a) => a.id !== app.id);
    writeLocalApps(next);
    return next;
  }

  const paths = [
    extractStoragePath(app.iconUrl),
    extractStoragePath(app.bannerUrl),
    extractStoragePath(app.apkUrl),
    ...(app.screenshots || []).map((s) => extractStoragePath(s.url)),
  ].filter(Boolean);

  if (paths.length > 0) {
    await supabase.storage.from(STORAGE_BUCKET).remove(paths);
  }

  const { error } = await supabase.from('apps').delete().eq('id', app.id);
  if (error) throw error;
  return await fetchApps();
}

export async function resetDemoApps() {
  const seed = JSON.parse(JSON.stringify(DEFAULT_APPS));
  if (!isSupabaseConfigured) {
    writeLocalApps(seed);
    return seed;
  }
  return await fetchApps();
}

export function triggerApkDownload(app, showToast) {
  if (!app.media?.includes('apk')) {
    showToast?.('This app is Web-only.', 'info');
    return;
  }
  if (app.apkUrl && !app.apkUrl.startsWith('blob:')) {
    const a = document.createElement('a');
    a.href = app.apkUrl;
    a.download = `${app.name.toLowerCase().replace(/\s+/g, '-')}-v${app.version}.apk`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast?.(`Downloading ${app.name} APK (${app.apkSize})...`, 'success');
    return;
  }

  const fileName = `${app.name.toLowerCase().replace(/\s+/g, '-')}-v${app.version}.apk`;
  const stub = new Blob(
    [
      `RayzenStore Demo APK Package\nApp: ${app.name}\nVersion: v${app.version}\nSize: ${app.apkSize}\n`,
    ],
    { type: 'application/vnd.android.package-archive' }
  );
  const url = URL.createObjectURL(stub);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast?.(`Downloading ${fileName} (${app.apkSize})...`, 'success');
}
