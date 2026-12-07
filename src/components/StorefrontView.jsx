import React from 'react';
import {
  Globe,
  Smartphone,
  ChevronRight,
  Check,
  Search as SearchIcon,
  Pencil,
  Trash2,
  PackageOpen,
} from 'lucide-react';
import { DEFAULT_BANNER, DEFAULT_ICON } from '../data/defaultApp';

export default function StorefrontView({
  apps,
  activeTab,
  filter,
  setFilter,
  searchQuery,
  setSearchQuery,
  isAdminUnlocked,
  onSelectApp,
  onOpenWeb,
  onInstallApk,
  onEditApp,
  onDeleteApp,
  onResetDemo,
}) {
  const isSearch = activeTab === 'search';
  const tabCategory = activeTab === 'tools' ? 'Tools' : 'Games';

  const tabApps = isSearch
    ? apps
    : apps.filter((app) => app.category === tabCategory);

  const featuredApp =
    !isSearch && tabApps.length > 0
      ? tabApps.find((a) => a.isFeatured) || tabApps[0]
      : null;

  const filteredApps = tabApps.filter((app) => {
    const media = app.media || [];
    if (filter !== 'all' && !media.includes(filter)) return false;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const matchName = app.name?.toLowerCase().includes(q);
      const matchCat = app.category?.toLowerCase().includes(q);
      const matchMedia = media.some((m) => m.toLowerCase().includes(q));
      const matchVer = app.version?.toLowerCase().includes(q);
      if (!matchName && !matchCat && !matchMedia && !matchVer) return false;
    }
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 flex flex-col gap-6">
      {isSearch && (
        <section className="flex flex-col gap-2">
          <h1 className="font-headline text-[22px] font-semibold text-on-surface">
            Search RayzenStore
          </h1>
          <label className="relative flex items-center">
            <SearchIcon className="w-5 h-5 text-on-surface-variant absolute left-4 pointer-events-none" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search games, tools, or platform (web, apk)..."
              className="w-full rounded-full bg-surface-container border border-outline-variant pl-11 pr-4 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
        </section>
      )}

      {featuredApp && (
        <section aria-label="Featured project">
          <article className="relative overflow-hidden rounded-xl bg-surface-container border border-outline-variant">
            <div
              onClick={() => onSelectApp(featuredApp)}
              className="relative h-56 md:h-72 w-full cursor-pointer"
            >
              <img
                src={featuredApp.bannerUrl || DEFAULT_BANNER}
                alt={`${featuredApp.name} cover`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/65 to-transparent" />
            </div>

            <div className="relative px-4 md:px-6 pb-4 md:pb-6 -mt-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <button
                type="button"
                onClick={() => onSelectApp(featuredApp)}
                className="flex items-end gap-4 min-w-0 text-left group"
              >
                <img
                  src={featuredApp.iconUrl || DEFAULT_ICON}
                  alt={`${featuredApp.name} icon`}
                  className="w-20 h-20 md:w-24 md:h-24 rounded-md object-cover border border-outline-variant bg-surface shrink-0 shadow-md"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    {featuredApp.media?.includes('web') && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant text-on-surface text-[12px] font-medium">
                        <Globe className="w-3.5 h-3.5 text-primary" />
                        <span>Web</span>
                      </span>
                    )}
                    {featuredApp.media?.includes('apk') && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-high border border-outline-variant text-on-surface text-[12px] font-medium">
                        <Smartphone className="w-3.5 h-3.5 text-primary" />
                        <span>APK</span>
                      </span>
                    )}
                  </div>
                  <h1 className="font-headline text-[22px] font-semibold text-on-surface group-hover:text-primary transition-colors truncate">
                    {featuredApp.name}
                  </h1>
                  <p className="text-[14px] text-on-surface-variant line-clamp-1">
                    {featuredApp.description}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                {featuredApp.media?.includes('web') && (
                  <button
                    type="button"
                    onClick={() => onOpenWeb(featuredApp)}
                    className="inline-flex items-center justify-center px-6 py-2.5 min-h-[44px] rounded-full bg-primary text-on-primary font-label text-[14px] font-semibold hover:opacity-90 transition-opacity"
                  >
                    Open Web
                  </button>
                )}
                {featuredApp.media?.includes('apk') && (
                  <button
                    type="button"
                    onClick={() => onInstallApk(featuredApp)}
                    className="inline-flex items-center justify-center px-6 py-2.5 min-h-[44px] rounded-full border border-outline-variant bg-surface-container text-primary font-label text-[14px] font-semibold hover:bg-surface-container-high transition-colors"
                  >
                    Install APK
                  </button>
                )}
              </div>
            </div>
          </article>
        </section>
      )}

      {/* Platform Filter Chips */}
      <section aria-label="Platform filters" className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {[
          { id: 'all', label: 'All', Icon: Check },
          { id: 'web', label: 'Web', Icon: Globe },
          { id: 'apk', label: 'App (APK)', Icon: Smartphone },
        ].map(({ id, label, Icon }) => {
          const selected = filter === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() => setFilter(id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[36px] rounded-full shrink-0 text-[12px] font-medium transition-colors ${
                selected
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </section>

      {/* Compact Vertical App List */}
      <section aria-label="App releases" className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-[18px] font-semibold text-on-surface">
            {isSearch
              ? 'All Apps & Games'
              : activeTab === 'games'
              ? 'Games & Arcade'
              : 'Developer Tools & Utilities'}
          </h2>
          <span className="font-label text-[12px] font-medium text-on-surface-variant tabular-nums">
            {filteredApps.length === 1 ? '1 app' : `${filteredApps.length} apps`}
          </span>
        </div>

        {filteredApps.length === 0 ? (
          <div className="rounded-lg bg-surface-container border border-outline-variant p-8 text-center flex flex-col items-center gap-3">
            <PackageOpen className="w-8 h-8 text-on-surface-variant" />
            <p className="text-[14px] text-on-surface-variant">
              No apps found in this view.
            </p>
            <button
              type="button"
              onClick={onResetDemo}
              className="px-4 py-2 rounded-full border border-outline-variant text-on-surface hover:bg-surface-container-high text-[13px] font-medium"
            >
              Restore Preview App
            </button>
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {filteredApps.map((app) => {
              const hasWeb = app.media?.includes('web');
              const hasApk = app.media?.includes('apk');
              const sizeText = hasApk ? app.apkSize || '10.0 MB' : 'Web App';
              return (
                <li
                  key={app.id}
                  className="flex items-center gap-2 rounded-md hover:bg-surface-container transition-colors pr-1"
                >
                  <button
                    type="button"
                    onClick={() => onSelectApp(app)}
                    className="flex items-center gap-4 p-2 flex-1 min-w-0 text-left"
                  >
                    <img
                      src={app.iconUrl || DEFAULT_ICON}
                      alt={`${app.name} icon`}
                      className="w-14 h-14 rounded-md object-cover border border-outline-variant shrink-0 bg-surface-container"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-title text-[16px] font-semibold text-on-surface truncate">
                        {app.name}
                      </div>
                      <div className="flex items-center gap-2 text-on-surface-variant text-[13px]">
                        <span>{app.category}</span>
                        <span>•</span>
                        <span className="tabular-nums">v{app.version}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-on-surface-variant">
                        <span className="inline-flex items-center gap-1">
                          {hasWeb && (
                            <Globe className="w-3.5 h-3.5 text-primary" aria-label="Web App" />
                          )}
                          {hasApk && (
                            <Smartphone
                              className="w-3.5 h-3.5 text-primary"
                              aria-label="Android APK"
                            />
                          )}
                        </span>
                        <span className="text-[12px] font-medium tabular-nums">
                          {sizeText}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-on-surface-variant shrink-0" />
                  </button>

                  {isAdminUnlocked && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditApp(app)}
                        aria-label={`Edit ${app.name}`}
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center text-primary hover:bg-surface-container-high"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteApp(app)}
                        aria-label={`Delete ${app.name}`}
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center text-error hover:bg-surface-container-high"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
