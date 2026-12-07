import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from 'firebase/firestore';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from '../firebase';
import { DEFAULT_APPS } from '../data/defaultApp';

const LOCAL_STORAGE_KEY = 'rayzenstore_apps_v1';
const APPS_COLLECTION = 'apps';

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
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchApps() {
  if (!isFirebaseConfigured) {
    return readLocalApps();
  }
  const q = query(collection(db, APPS_COLLECTION), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  if (snapshot.empty) {
    return [];
  }
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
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
  if (!isFirebaseConfigured) {
    if (onProgress) onProgress(100);
    if (file.type.startsWith('image/')) {
      return await fileToDataUrl(file);
    }
    return URL.createObjectURL(file);
  }

  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storageRef = ref(storage, `${folder}/${safeName}`);
  const task = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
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
    createdAt: appPayload.createdAt || Date.now(),
    isBuiltInDemo: Boolean(appPayload.isBuiltInDemo),
  };

  if (!isFirebaseConfigured) {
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

  if (existingId) {
    await updateDoc(doc(db, APPS_COLLECTION, existingId), cleanPayload);
    return { ...cleanPayload, id: existingId };
  }
  const refDoc = await addDoc(collection(db, APPS_COLLECTION), cleanPayload);
  return { ...cleanPayload, id: refDoc.id };
}

async function tryDeleteStorageUrl(url) {
  if (!isFirebaseConfigured || !url || !url.includes('firebasestorage.googleapis.com')) {
    return;
  }
  try {
    await deleteObject(ref(storage, url));
  } catch {
    // Ignore missing or external URLs
  }
}

export async function deleteAppRecord(app) {
  if (!isFirebaseConfigured) {
    const next = readLocalApps().filter((a) => a.id !== app.id);
    writeLocalApps(next);
    return next;
  }

  await Promise.all([
    tryDeleteStorageUrl(app.iconUrl),
    tryDeleteStorageUrl(app.bannerUrl),
    tryDeleteStorageUrl(app.apkUrl),
    ...(app.screenshots || []).map((s) => tryDeleteStorageUrl(s.url)),
  ]);
  await deleteDoc(doc(db, APPS_COLLECTION, app.id));
  return await fetchApps();
}

export async function resetDemoApps() {
  const seed = JSON.parse(JSON.stringify(DEFAULT_APPS));
  if (!isFirebaseConfigured) {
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
