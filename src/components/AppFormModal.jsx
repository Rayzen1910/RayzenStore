import React, { useEffect, useRef, useState } from 'react';
import { X, Image as ImageIcon, Upload, Plus, Sparkles } from 'lucide-react';
import { DEFAULT_ICON } from '../data/defaultApp';
import { uploadFile } from '../services/appService';
import LogoCropModal from './LogoCropModal';

export default function AppFormModal({ initialApp, onClose, onSave, showToast }) {
  const isEdit = Boolean(initialApp);
  const [name, setName] = useState(initialApp?.name || '');
  const [category, setCategory] = useState(initialApp?.category || 'Games');
  const [hasWeb, setHasWeb] = useState(
    initialApp ? Boolean(initialApp.media?.includes('web')) : true
  );
  const [hasApk, setHasApk] = useState(
    initialApp ? Boolean(initialApp.media?.includes('apk')) : true
  );
  const [version, setVersion] = useState(initialApp?.version || '1.0.0');
  const [vercelUrl, setVercelUrl] = useState(initialApp?.vercelUrl || '');
  const [githubUrl, setGithubUrl] = useState(initialApp?.githubUrl || '');
  const [iconUrl, setIconUrl] = useState(initialApp?.iconUrl || DEFAULT_ICON);
  const [bannerUrl, setBannerUrl] = useState(initialApp?.bannerUrl || '');
  const [bannerLabel, setBannerLabel] = useState(
    initialApp?.bannerUrl ? 'Banner uploaded' : 'Optional 16:9 banner'
  );
  const [apkUrl, setApkUrl] = useState(initialApp?.apkUrl || '');
  const [apkSize, setApkSize] = useState(initialApp?.apkSize || '10.0 MB');
  const [apkLabel, setApkLabel] = useState(
    initialApp?.apkUrl ? 'Existing APK attached' : 'Click to upload .apk'
  );
  const [apkProgress, setApkProgress] = useState(null);
  const [screenshots, setScreenshots] = useState(initialApp?.screenshots || []);
  const [isFeatured, setIsFeatured] = useState(Boolean(initialApp?.isFeatured));
  const [description, setDescription] = useState(initialApp?.description || '');
  const [updateNotes, setUpdateNotes] = useState(initialApp?.updateNotes || '');
  const [updatedAt, setUpdatedAt] = useState(initialApp?.updatedAt || '');
  const [saving, setSaving] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [logoEditor, setLogoEditor] = useState(null);

  const logoInputRef = useRef(null);
  const apkInputRef = useRef(null);
  const bannerInputRef = useRef(null);
  const screenshotInputRef = useRef(null);

  const normalizeOptionalUrl = (value) => {
    const trimmed = (value || '').trim();
    if (!trimmed) return '';
    if (/^(https?:\/\/|blob:|data:)/i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  useEffect(() => {
    return () => {
      if (logoEditor?.objectUrl) {
        URL.revokeObjectURL(logoEditor.objectUrl);
      }
    };
  }, [logoEditor]);

  const closeLogoEditor = () => {
    if (logoEditor?.objectUrl) {
      URL.revokeObjectURL(logoEditor.objectUrl);
    }
    setLogoEditor(null);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const objUrl = URL.createObjectURL(file);
    setLogoEditor({ src: objUrl, fileName: file.name, objectUrl: objUrl });
  };

  const handleLogoCropApply = async (croppedFile, err) => {
    closeLogoEditor();
    if (err || !croppedFile) {
      console.error('Logo crop failed:', err);
      showToast(`Failed to process logo: ${err?.message || 'Unknown error'}`, 'error');
      return;
    }
    setUploadingCount((c) => c + 1);
    try {
      const url = await uploadFile(croppedFile, 'logos');
      setIconUrl(url);
      showToast('Logo ready', 'success');
    } catch (uploadErr) {
      console.error('Logo upload failed:', uploadErr);
      showToast(`Failed to upload logo: ${uploadErr?.message || 'Unknown error'}`, 'error');
    } finally {
      setUploadingCount((c) => Math.max(0, c - 1));
    }
  };

  const handleBannerChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingCount((c) => c + 1);
    try {
      setBannerLabel('Uploading...');
      const url = await uploadFile(file, 'banners');
      setBannerUrl(url);
      setBannerLabel(file.name);
      showToast('Banner uploaded', 'success');
    } catch (err) {
      console.error('Banner upload failed:', err);
      setBannerLabel('Upload failed');
      showToast(`Failed to upload banner: ${err?.message || 'Unknown error'}`, 'error');
    } finally {
      setUploadingCount((c) => Math.max(0, c - 1));
    }
  };

  const handleApkChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.apk')) {
      showToast('Please select a valid .apk file', 'error');
      return;
    }
    const sizeMb = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
    setApkSize(sizeMb);
    setApkLabel(file.name);
    setApkProgress(0);
    setUploadingCount((c) => c + 1);
    try {
      const url = await uploadFile(file, 'apks', (pct) => setApkProgress(pct));
      setApkUrl(url);
      setApkProgress(100);
      showToast(`${file.name} (${sizeMb}) ready`, 'success');
    } catch (err) {
      console.error('APK upload failed:', err);
      setApkProgress(null);
      setApkLabel('Upload failed — click to retry');
      showToast(`Failed to upload APK: ${err?.message || 'Unknown error'}`, 'error');
    } finally {
      setUploadingCount((c) => Math.max(0, c - 1));
    }
  };

  const detectRatio = (file) =>
    new Promise((resolve) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        const ratio = img.width >= img.height ? '16:9' : '9:16';
        URL.revokeObjectURL(objUrl);
        resolve(ratio);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve('9:16');
      };
      img.src = objUrl;
    });

  const handleScreenshotsChange = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setUploadingCount((c) => c + 1);
    try {
      for (const file of files) {
        try {
          const [ratio, url] = await Promise.all([
            detectRatio(file),
            uploadFile(file, 'screenshots'),
          ]);
          setScreenshots((prev) => [...prev, { url, ratio, name: file.name }]);
        } catch (err) {
          console.error(`Screenshot upload failed (${file.name}):`, err);
          showToast(
            `Failed to upload ${file.name}: ${err?.message || 'Unknown error'}`,
            'error'
          );
        }
      }
    } finally {
      setUploadingCount((c) => Math.max(0, c - 1));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploadingCount > 0) {
      showToast('Please wait for file uploads to finish', 'info');
      return;
    }
    if (!name.trim()) {
      showToast('App Name is required', 'error');
      return;
    }
    const media = [];
    if (hasWeb) media.push('web');
    if (hasApk) media.push('apk');
    if (media.length === 0) {
      showToast('Select at least one platform (Web or App APK)', 'error');
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          category,
          media,
          vercelUrl: hasWeb ? normalizeOptionalUrl(vercelUrl) : '',
          githubUrl: normalizeOptionalUrl(githubUrl),
          apkUrl: hasApk ? normalizeOptionalUrl(apkUrl) : '',
          apkSize: hasApk ? apkSize : 'Web App',
          version: version.trim() || '1.0.0',
          iconUrl,
          bannerUrl,
          screenshots: screenshots.map(({ url, ratio, name: sName }) => ({
            url,
            ratio,
            ...(sName ? { name: sName } : {}),
          })),
          isFeatured,
          description: description.trim(),
          updateNotes: isEdit ? updateNotes.trim() : '',
          updatedAt: isEdit ? updatedAt.trim() : '',
          includeUpdateFields: Boolean(
            isEdit &&
              (updateNotes.trim() ||
                updatedAt.trim() ||
                initialApp?.updateNotes ||
                initialApp?.updatedAt)
          ),
          createdAt: initialApp?.createdAt || Date.now(),
          isBuiltInDemo: initialApp?.isBuiltInDemo || false,
        },
        initialApp?.id || null
      );
      onClose();
    } catch (err) {
      console.error('Save release failed:', err);
      showToast(`Failed to save: ${err?.message || 'Unknown error'}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-2xl rounded-xl bg-surface-container border border-outline-variant text-on-surface shadow-2xl my-auto max-h-[90vh] overflow-y-auto">
        <div className="p-6 flex flex-col gap-5">
          <header className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              {isEdit ? `Edit ${initialApp.name}` : 'Add New App'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container-high"
            >
              <X className="w-5 h-5" />
            </button>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoChange}
            />
            <input
              ref={apkInputRef}
              type="file"
              accept="*/*"
              className="hidden"
              onChange={handleApkChange}
            />
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleBannerChange}
            />
            <input
              ref={screenshotInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleScreenshotsChange}
            />

            {/* Logo + Name/Category */}
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <img
                  src={iconUrl || DEFAULT_ICON}
                  alt="App logo preview"
                  className="w-20 h-20 rounded-md object-cover border border-outline-variant bg-surface"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="text-[12px] font-medium text-primary hover:underline"
                  >
                    Change
                  </button>
                  <span className="text-[12px] text-outline">•</span>
                  <button
                    type="button"
                    onClick={() =>
                      setLogoEditor({
                        src: iconUrl || DEFAULT_ICON,
                        fileName: `${name.trim() || 'logo'}.png`,
                        objectUrl: null,
                      })
                    }
                    className="text-[12px] font-medium text-primary hover:underline"
                  >
                    Adjust
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 w-full">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface-variant">
                    App Name
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Orbit Dash"
                    className="w-full rounded bg-surface border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface-variant">
                    Category
                  </span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded bg-surface border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="Games">Games</option>
                    <option value="Tools">Tools</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Media Checkboxes + Version */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-on-surface-variant">
                  Supported Media
                </span>
                <div className="flex items-center gap-6 py-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasWeb}
                      onChange={(e) => setHasWeb(e.target.checked)}
                      className="rounded bg-surface border-outline-variant text-primary focus:ring-primary"
                    />
                    <span className="text-[14px] text-on-surface">Web</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasApk}
                      onChange={(e) => setHasApk(e.target.checked)}
                      className="rounded bg-surface border-outline-variant text-primary focus:ring-primary"
                    />
                    <span className="text-[14px] text-on-surface">App (APK)</span>
                  </label>
                </div>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-on-surface-variant">
                  Version
                </span>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="1.0.0"
                  className="w-full rounded bg-surface border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>

            {/* URLs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {hasWeb && (
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface-variant">
                    Vercel URL
                  </span>
                  <input
                    type="text"
                    inputMode="url"
                    value={vercelUrl}
                    onChange={(e) => setVercelUrl(e.target.value)}
                    placeholder="https://your-app.vercel.app"
                    className="w-full rounded bg-surface border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>
              )}
              <label className={`flex flex-col gap-1 ${!hasWeb ? 'sm:col-span-2' : ''}`}>
                <span className="text-[12px] font-medium text-on-surface-variant">
                  GitHub Repository URL (Optional)
                </span>
                <input
                  type="text"
                  inputMode="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full rounded bg-surface border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>

            {/* Direct APK & Banner Upload */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {hasApk && (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => apkInputRef.current?.click()}
                    className="text-left rounded-md border border-dashed border-outline-variant bg-surface p-3.5 flex flex-col gap-1.5 hover:border-primary transition-colors"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[12px] font-medium text-on-surface inline-flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5 text-primary" />
                        Direct .apk Upload
                      </span>
                      <span className="text-[12px] font-medium text-primary tabular-nums">
                        {apkSize}
                      </span>
                    </div>
                    <p className="text-[13px] text-on-surface-variant truncate w-full">
                      {apkLabel}
                    </p>
                    {apkProgress !== null && (
                      <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${apkProgress}%` }}
                        />
                      </div>
                    )}
                  </button>
                  <input
                    type="text"
                    inputMode="url"
                    value={apkUrl}
                    onChange={(e) => setApkUrl(e.target.value)}
                    placeholder="Or paste external .apk URL (optional)"
                    className="w-full rounded bg-surface border border-outline-variant px-3.5 py-2 text-[13px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => bannerInputRef.current?.click()}
                className={`text-left rounded-md border border-dashed border-outline-variant bg-surface p-3.5 flex flex-col gap-1.5 hover:border-primary transition-colors self-start ${
                  !hasApk ? 'sm:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[12px] font-medium text-on-surface">
                    Banner Image (Optional)
                  </span>
                  <ImageIcon className="w-4 h-4 text-primary" />
                </div>
                <p className="text-[13px] text-on-surface-variant truncate w-full">
                  {bannerLabel}
                </p>
              </button>
            </div>

            {/* Featured Banner Checkbox */}
            <label className="inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="rounded bg-surface border-outline-variant text-primary focus:ring-primary"
              />
              <span className="text-[14px] text-on-surface">
                Set as Featured Banner
              </span>
            </label>

            {/* Multi-Screenshot Uploader */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-on-surface-variant">
                Screenshots (auto-detects 9:16 or 16:9)
              </span>
              <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-md bg-surface border border-outline-variant">
                {screenshots.map((shot, idx) => (
                  <span
                    key={`${shot.url}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high border border-outline-variant text-[12px]"
                  >
                    <span className="text-on-surface max-w-[140px] truncate">
                      {shot.name || `Screenshot ${idx + 1}`}
                    </span>
                    <span className="text-primary font-medium">{shot.ratio}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setScreenshots((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove screenshot"
                      className="text-on-surface-variant hover:text-error"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => screenshotInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-outline-variant text-primary hover:bg-surface-container-high text-[12px] font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Screenshot</span>
                </button>
              </div>
            </div>

            {/* Description */}
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-on-surface-variant">
                Description
              </span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your app..."
                className="w-full rounded bg-surface border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            {/* Update / What's New Section (Only when editing an existing app) */}
            {isEdit && (
              <div className="rounded-lg bg-surface border border-outline-variant p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="font-label text-[13px] font-semibold text-on-surface">
                      Update (What&apos;s New?)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setUpdatedAt(new Date().toLocaleDateString('en-CA'))
                    }
                    className="text-[12px] font-medium text-primary hover:underline"
                  >
                    Set Today
                  </button>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface-variant">
                    Updated Date
                  </span>
                  <input
                    type="date"
                    value={updatedAt}
                    onChange={(e) => setUpdatedAt(e.target.value)}
                    className="w-full rounded bg-surface-container border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none [color-scheme:dark]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface-variant">
                    What&apos;s New in This Update
                  </span>
                  <textarea
                    rows={3}
                    value={updateNotes}
                    onChange={(e) => setUpdateNotes(e.target.value)}
                    placeholder="Write what changed in this update (e.g. Fixed bugs, added new features)..."
                    className="w-full rounded bg-surface-container border border-outline-variant px-3.5 py-2 text-[14px] text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>
              </div>
            )}

            <footer className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 min-h-[44px] rounded-full text-on-surface-variant hover:bg-surface-container-high font-label text-[14px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploadingCount > 0}
                className="px-6 py-2.5 min-h-[44px] rounded-full bg-primary text-on-primary hover:opacity-90 disabled:opacity-50 font-label text-[14px] font-semibold"
              >
                {uploadingCount > 0
                  ? 'Uploading...'
                  : saving
                  ? 'Saving...'
                  : 'Save Release'}
              </button>
            </footer>
          </form>
        </div>
      </div>

      {logoEditor && (
        <LogoCropModal
          imageSrc={logoEditor.src}
          fileName={logoEditor.fileName}
          onCancel={closeLogoEditor}
          onApply={handleLogoCropApply}
        />
      )}
    </div>
  );
}
