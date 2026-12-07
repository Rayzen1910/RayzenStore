import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Gamepad2,
  Wrench,
  Search,
  Shield,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { isSupabaseConfigured } from './supabase';
import {
  readCachedApps,
  fetchAppsWithCache,
  formatSupabaseError,
  saveAppRecord,
  deleteAppRecord,
  resetDemoApps,
  triggerApkDownload,
} from './services/appService';
import StorefrontView from './components/StorefrontView';
import AppDetailView from './components/AppDetailView';
import AdminView from './components/AdminView';
import AppFormModal from './components/AppFormModal';
import OrbitDashModal from './components/OrbitDashModal';

const ADMIN_STORAGE_KEY = 'atarstore_admin_unlocked';

const NAV_ITEMS = [
  { id: 'games', label: 'Games', Icon: Gamepad2 },
  { id: 'tools', label: 'Tools', Icon: Wrench },
  { id: 'search', label: 'Search', Icon: Search },
  { id: 'admin', label: 'Admin', Icon: Shield },
];

export default function App() {
  const [apps, setApps] = useState(() =>
    isSupabaseConfigured ? readCachedApps() : []
  );
  const [loading, setLoading] = useState(() =>
    isSupabaseConfigured ? readCachedApps().length === 0 : true
  );
  const [activeTab, setActiveTab] = useState('games');
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(
    () => localStorage.getItem(ADMIN_STORAGE_KEY) === '1'
  );
  const [formModalState, setFormModalState] = useState({ open: false, app: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewApp, setPreviewApp] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [toast, setToast] = useState(null);
  const appsRef = useRef(apps);

  useEffect(() => {
    appsRef.current = apps;
  }, [apps]);

  const pushNavState = useCallback((next) => {
    window.history.pushState(
      {
        rayzen: true,
        tab: next.tab || 'games',
        appId: next.appId || null,
        overlay: next.overlay || null,
      },
      ''
    );
  }, []);

  useEffect(() => {
    if (!window.history.state?.rayzen) {
      window.history.replaceState(
        { rayzen: true, tab: 'games', appId: null, overlay: null },
        ''
      );
    }

    const handlePopState = (event) => {
      const st = event.state;
      if (!st || !st.rayzen) {
        setLightboxIndex(null);
        setPreviewApp(null);
        setFormModalState({ open: false, app: null });
        setDeleteTarget(null);
        setSelectedApp(null);
        setActiveTab('games');
        return;
      }

      setActiveTab(st.tab || 'games');
      setSelectedApp(
        st.appId ? appsRef.current.find((a) => a.id === st.appId) || null : null
      );
      if (st.overlay !== 'lightbox') setLightboxIndex(null);
      if (st.overlay !== 'preview') setPreviewApp(null);
      if (st.overlay !== 'form') setFormModalState({ open: false, app: null });
      if (st.overlay !== 'delete') setDeleteTarget(null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const showToast = useCallback((message, variant = 'info') => {
    setToast({ message, variant, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const loadApps = useCallback(async () => {
    if (appsRef.current.length === 0) {
      setLoading(true);
    }
    try {
      const result = await fetchAppsWithCache();
      if (result.apps.length > 0 || !result.error) {
        setApps(result.apps);
        setSelectedApp((prev) =>
          prev ? result.apps.find((a) => a.id === prev.id) || prev : null
        );
      }
      if (result.error) {
        if (result.fromCache || appsRef.current.length > 0) {
          console.warn('Using cached apps because database is unavailable:', result.error);
        } else {
          showToast(
            `Failed to load apps: ${formatSupabaseError(result.error, 'Check Supabase config')}`,
            'error'
          );
        }
      }
    } catch (err) {
      if (appsRef.current.length === 0) {
        showToast(
          `Failed to load apps: ${formatSupabaseError(err, 'Check Supabase config')}`,
          'error'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const handleUnlock = () => {
    localStorage.setItem(ADMIN_STORAGE_KEY, '1');
    setIsAdminUnlocked(true);
    showToast('Admin Mode unlocked', 'success');
  };

  const handleLock = () => {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    setIsAdminUnlocked(false);
    showToast('Admin Mode locked', 'info');
  };

  const openPreview = useCallback(
    (app) => {
      pushNavState({
        tab: activeTab,
        appId: selectedApp?.id || null,
        overlay: 'preview',
      });
      setPreviewApp(app);
    },
    [activeTab, selectedApp?.id, pushNavState]
  );

  const closePreview = useCallback(() => {
    if (window.history.state?.rayzen && window.history.state?.overlay === 'preview') {
      window.history.back();
    } else {
      setPreviewApp(null);
    }
  }, []);

  const openFormModal = useCallback(
    (app = null) => {
      pushNavState({
        tab: activeTab,
        appId: selectedApp?.id || null,
        overlay: 'form',
      });
      setFormModalState({ open: true, app });
    },
    [activeTab, selectedApp?.id, pushNavState]
  );

  const closeFormModal = useCallback(() => {
    if (window.history.state?.rayzen && window.history.state?.overlay === 'form') {
      window.history.back();
    } else {
      setFormModalState({ open: false, app: null });
    }
  }, []);

  const openDeleteModal = useCallback(
    (app) => {
      pushNavState({
        tab: activeTab,
        appId: selectedApp?.id || null,
        overlay: 'delete',
      });
      setDeleteTarget(app);
    },
    [activeTab, selectedApp?.id, pushNavState]
  );

  const closeDeleteModal = useCallback(() => {
    if (window.history.state?.rayzen && window.history.state?.overlay === 'delete') {
      window.history.back();
    } else {
      setDeleteTarget(null);
    }
  }, []);

  const openLightbox = useCallback(
    (index) => {
      pushNavState({
        tab: activeTab,
        appId: selectedApp?.id || null,
        overlay: 'lightbox',
      });
      setLightboxIndex(index);
    },
    [activeTab, selectedApp?.id, pushNavState]
  );

  const closeLightbox = useCallback(() => {
    if (window.history.state?.rayzen && window.history.state?.overlay === 'lightbox') {
      window.history.back();
    } else {
      setLightboxIndex(null);
    }
  }, []);

  const handleOpenWeb = (app) => {
    if (app.isBuiltInDemo || !app.vercelUrl) {
      openPreview(app);
      return;
    }
    const targetUrl = /^https?:\/\//i.test(app.vercelUrl.trim())
      ? app.vercelUrl.trim()
      : `https://${app.vercelUrl.trim()}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleShare = (app) => {
    const url = window.location.href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(
        () => showToast(`${app.name} link copied to clipboard`, 'success'),
        () => showToast(`${app.name} ready to share`, 'success')
      );
    } else {
      showToast(`${app.name} ready to share`, 'success');
    }
  };

  const handleSaveApp = async (payload, existingId) => {
    const saved = await saveAppRecord(payload, existingId);
    await loadApps();
    if (selectedApp?.id === saved.id) {
      setSelectedApp(saved);
    }
    showToast(`${saved.name} saved`, 'success');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    closeDeleteModal();
    try {
      const next = await deleteAppRecord(target);
      setApps(next);
      if (selectedApp?.id === target.id) {
        setSelectedApp(null);
      }
      showToast(`${target.name} deleted`, 'info');
    } catch (err) {
      showToast(`Failed to delete app: ${formatSupabaseError(err)}`, 'error');
    }
  };

  const handleResetDemo = async () => {
    const next = await resetDemoApps();
    setApps(next);
    showToast('Preview app restored', 'success');
  };

  const handleSelectApp = (app) => {
    pushNavState({ tab: activeTab, appId: app.id, overlay: null });
    setSelectedApp(app);
    window.scrollTo(0, 0);
  };

  const handleBackFromDetail = () => {
    if (window.history.state?.rayzen && window.history.state?.appId) {
      window.history.back();
    } else {
      setSelectedApp(null);
    }
  };

  const handleTabChange = (tabId) => {
    if (!selectedApp && activeTab === tabId) return;
    pushNavState({ tab: tabId, appId: null, overlay: null });
    setSelectedApp(null);
    setActiveTab(tabId);
    window.scrollTo(0, 0);
  };

  const showFab =
    isAdminUnlocked &&
    !selectedApp &&
    (activeTab === 'games' || activeTab === 'tools' || activeTab === 'admin');

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-surface text-on-surface">
      {/* Desktop / Tablet Persistent Left Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 shrink-0 min-h-screen bg-surface-container border-r border-outline-variant p-4 sticky top-0 self-start">
        <div className="flex items-center gap-2.5 px-2 py-2 mb-6">
          <div className="w-10 h-10 rounded-md bg-white border border-outline-variant overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_4qkwnb4qkwnb4qkw_8291a664.jpg"
              alt="RayzenStore logo"
              className="w-full h-full object-cover object-[50%_41%] scale-[2.3] origin-[50%_41%]"
            />
          </div>
          <div>
            <div className="font-headline text-[18px] font-semibold text-on-surface leading-tight">
              RayzenStore
            </div>
            <div className="font-label text-[12px] text-on-surface-variant">
              Rayzen Studio
            </div>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex flex-col gap-1 flex-1">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = !selectedApp && activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleTabChange(id)}
                className={`flex items-center gap-4 px-4 py-2.5 rounded-full transition-colors text-left ${
                  isActive
                    ? 'bg-primary-container text-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-label text-[14px] font-semibold">
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-outline-variant px-2">
          <p className="font-label text-[12px] text-on-surface-variant">
            Web &amp; Android Releases
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-20 md:pb-8">
        {!selectedApp && (
          <header className="flex md:hidden items-center justify-between px-4 py-2.5 border-b border-outline-variant bg-surface sticky top-0 z-20">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-sm bg-white border border-outline-variant overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_4qkwnb4qkwnb4qkw_8291a664.jpg"
                  alt="RayzenStore logo"
                  className="w-full h-full object-cover object-[50%_41%] scale-[2.3] origin-[50%_41%]"
                />
              </div>
              <span className="font-headline text-[18px] font-semibold text-on-surface">
                RayzenStore
              </span>
            </div>
            <span className="font-label text-[12px] text-on-surface-variant">
              Rayzen Studio
            </span>
          </header>
        )}

        {loading ? (
          <div className="max-w-4xl mx-auto px-4 md:px-8 py-12 flex items-center justify-center text-on-surface-variant text-[14px]">
            Loading RayzenStore...
          </div>
        ) : selectedApp ? (
          <AppDetailView
            app={selectedApp}
            onBack={handleBackFromDetail}
            onOpenWeb={handleOpenWeb}
            onInstallApk={(app) => triggerApkDownload(app, showToast)}
            onShare={handleShare}
            lightboxIndex={lightboxIndex}
            onOpenLightbox={openLightbox}
            onCloseLightbox={closeLightbox}
          />
        ) : activeTab === 'admin' ? (
          <AdminView
            apps={apps}
            isUnlocked={isAdminUnlocked}
            onUnlock={handleUnlock}
            onLock={handleLock}
            onNewApp={() => openFormModal(null)}
            onEditApp={(app) => openFormModal(app)}
            onDeleteApp={(app) => openDeleteModal(app)}
            onSelectApp={handleSelectApp}
            onResetDemo={handleResetDemo}
          />
        ) : (
          <StorefrontView
            apps={apps}
            activeTab={activeTab}
            filter={filter}
            setFilter={setFilter}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            isAdminUnlocked={isAdminUnlocked}
            onSelectApp={handleSelectApp}
            onOpenWeb={handleOpenWeb}
            onInstallApk={(app) => triggerApkDownload(app, showToast)}
            onEditApp={(app) => openFormModal(app)}
            onDeleteApp={(app) => openDeleteModal(app)}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      {/* Admin Floating Action Button ("+") */}
      {showFab && (
        <button
          type="button"
          onClick={() => openFormModal(null)}
          aria-label="Add new app"
          className="fixed bottom-20 md:bottom-6 right-6 z-30 w-14 h-14 rounded-md bg-primary text-on-primary shadow-lg flex items-center justify-center hover:opacity-90 transition-opacity"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-container border-t border-outline-variant px-2 py-1 grid grid-cols-4"
      >
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = !selectedApp && activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleTabChange(id)}
              className={`flex flex-col items-center justify-center gap-1 py-1 rounded-md ${
                isActive ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              <span
                className={`px-4 py-1 rounded-full inline-flex items-center justify-center ${
                  isActive ? 'bg-primary-container' : ''
                }`}
              >
                <Icon className="w-5 h-5" />
              </span>
              <span className="font-label text-[12px] font-medium">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Add / Edit App Modal */}
      {formModalState.open && (
        <AppFormModal
          initialApp={formModalState.app}
          onClose={closeFormModal}
          onSave={handleSaveApp}
          showToast={showToast}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && closeDeleteModal()}
        >
          <div className="w-full max-w-sm rounded-xl bg-surface-container border border-outline-variant p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center gap-2 text-error">
              <Trash2 className="w-5 h-5" />
              <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                Delete Release?
              </h2>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Remove &ldquo;{deleteTarget.name}&rdquo; (v{deleteTarget.version}) from RayzenStore?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeDeleteModal}
                className="px-4 py-2 rounded-full text-on-surface-variant hover:bg-surface-container-high font-label text-[14px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-full bg-error text-on-error hover:opacity-90 font-label text-[14px] font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Orbit Dash Web App Preview */}
      {previewApp && (
        <OrbitDashModal app={previewApp} onClose={closePreview} />
      )}

      {/* Global Toast */}
      {toast && (
        <div
          className={`fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-2.5 rounded-full border shadow-lg flex items-center gap-2 ${
            toast.variant === 'error'
              ? 'bg-error-container border-error/40 text-on-error-container'
              : toast.variant === 'success'
              ? 'bg-surface-container-highest border-success/50 text-success'
              : 'bg-surface-container-highest border-outline-variant text-on-surface'
          }`}
        >
          {toast.variant === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : toast.variant === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <Info className="w-4 h-4 shrink-0" />
          )}
          <span className="font-label text-[12px] font-medium">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
