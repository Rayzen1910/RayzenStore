import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Database,
} from 'lucide-react';
import { DEFAULT_ICON } from '../data/defaultApp';
import { isSupabaseConfigured } from '../supabase';

export default function AdminView({
  apps,
  isUnlocked,
  onUnlock,
  onLock,
  onNewApp,
  onEditApp,
  onDeleteApp,
  onSelectApp,
  onResetDemo,
}) {
  const [keyInput, setKeyInput] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (keyInput.trim() === 'atarapp') {
      setError(false);
      setKeyInput('');
      onUnlock();
    } else {
      setError(true);
    }
  };

  if (!isUnlocked) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-12 flex flex-col items-center justify-center">
        <div className="w-full max-w-md rounded-xl bg-surface-container border border-outline-variant p-8 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-14 h-14 rounded-full bg-primary-container border border-outline-variant flex items-center justify-center">
              <Lock className="w-6 h-6 text-primary" />
            </div>
            <h1 className="font-headline text-[22px] font-semibold text-on-surface">
              Admin Mode
            </h1>
            <p className="text-[14px] text-on-surface-variant">
              Enter your studio key to add, edit, or remove store releases.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-medium text-on-surface-variant">
                Admin Key
              </span>
              <input
                type="password"
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value);
                  if (error) setError(false);
                }}
                placeholder="Enter Admin Key"
                autoComplete="current-password"
                className="w-full rounded bg-surface border border-outline-variant px-4 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
            {error && (
              <p className="text-[13px] text-error">
                Incorrect admin key. Please try again.
              </p>
            )}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full bg-primary text-on-primary hover:opacity-90 font-label text-[14px] font-semibold transition-opacity"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock Admin</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-headline text-[22px] font-semibold text-on-surface">
              Manage Releases
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container border border-outline-variant text-success text-[12px] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Unlocked</span>
            </span>
          </div>
          <p className="text-[14px] text-on-surface-variant mt-1">
            Edit app metadata, upload new APKs, or publish web builds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isSupabaseConfigured && (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full border border-outline-variant bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface text-[13px] font-medium"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onLock}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full border border-outline-variant bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface text-[13px] font-medium"
          >
            <Lock className="w-4 h-4" />
            <span>Lock</span>
          </button>
          <button
            type="button"
            onClick={onNewApp}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-primary text-on-primary hover:opacity-90 text-[13px] font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>New App</span>
          </button>
        </div>
      </div>

      {!isSupabaseConfigured && (
        <div className="rounded-lg bg-surface-container border border-outline-variant p-4 flex items-start gap-3">
          <Database className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div className="text-[13px] text-on-surface-variant">
            <span className="font-semibold text-on-surface">Local Preview Mode:</span>{' '}
            Supabase env vars (<code className="text-primary">VITE_SUPABASE_URL</code> &amp; <code className="text-primary">VITE_SUPABASE_ANON_KEY</code>) are not configured yet, so changes are saved in <code className="text-primary">localStorage</code>. Add them to <code className="text-primary">.env</code> or Vercel Environment Variables to sync with Supabase.
          </div>
        </div>
      )}

      {apps.length === 0 ? (
        <div className="rounded-lg bg-surface-container border border-outline-variant p-8 text-center flex flex-col items-center gap-3">
          <p className="text-[14px] text-on-surface-variant">
            No releases in store yet.
          </p>
          <button
            type="button"
            onClick={onNewApp}
            className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-[14px] font-semibold"
          >
            Create First App
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {apps.map((app) => {
            const sizeLabel = app.media?.includes('apk')
              ? app.apkSize || '10.0 MB'
              : 'Web App';
            return (
              <li
                key={app.id}
                className="flex items-center justify-between gap-4 p-2.5 rounded-md bg-surface-container border border-outline-variant"
              >
                <button
                  type="button"
                  onClick={() => onSelectApp(app)}
                  className="flex items-center gap-3.5 min-w-0 flex-1 text-left group"
                >
                  <img
                    src={app.iconUrl || DEFAULT_ICON}
                    alt={`${app.name} icon`}
                    className="w-14 h-14 rounded-md object-cover border border-outline-variant shrink-0 bg-surface"
                  />
                  <div className="min-w-0">
                    <div className="font-title text-[16px] font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                      {app.name}
                    </div>
                    <div className="text-[13px] text-on-surface-variant">
                      {app.category} • v{app.version} • {sizeLabel}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditApp(app)}
                    aria-label={`Edit ${app.name}`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full text-primary hover:bg-surface-container-high transition-colors"
                  >
                    <Pencil className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteApp(app)}
                    aria-label={`Delete ${app.name}`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full text-error hover:bg-surface-container-high transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
