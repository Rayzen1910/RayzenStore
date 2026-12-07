import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Share2,
  Download,
  ExternalLink,
  Globe,
  Smartphone,
  Github,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
  X,
} from 'lucide-react';
import { DEFAULT_ICON } from '../data/defaultApp';

export default function AppDetailView({
  app,
  onBack,
  onOpenWeb,
  onInstallApk,
  onShare,
  lightboxSrc: controlledLightboxSrc,
  onOpenLightbox,
  onCloseLightbox,
}) {
  const [localLightboxSrc, setLocalLightboxSrc] = useState(null);
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [isWhatsNewExpanded, setIsWhatsNewExpanded] = useState(false);

  useEffect(() => {
    setIsAboutExpanded(false);
    setIsWhatsNewExpanded(false);
  }, [app?.id]);

  if (!app) return null;

  const lightboxSrc =
    controlledLightboxSrc !== undefined ? controlledLightboxSrc : localLightboxSrc;
  const handleOpenLightbox = (src) => {
    if (onOpenLightbox) {
      onOpenLightbox(src);
    } else {
      setLocalLightboxSrc(src);
    }
  };
  const handleCloseLightbox = () => {
    if (onCloseLightbox) {
      onCloseLightbox();
    } else {
      setLocalLightboxSrc(null);
    }
  };

  const hasWeb = app.media?.includes('web');
  const hasApk = app.media?.includes('apk');
  const platformLabel =
    hasWeb && hasApk ? 'Web & APK' : hasApk ? 'APK' : 'Web';
  const sizeLabel = hasApk ? app.apkSize || '10.0 MB' : 'Web App';
  const screenshots = Array.isArray(app.screenshots) ? app.screenshots : [];

  const descriptionText = (app.description || '').trim();
  const paragraphs = descriptionText
    ? descriptionText.split(/\r?\n\s*\r?\n/).filter((p) => p.trim().length > 0)
    : [];
  const firstParagraph = paragraphs[0] || '';
  const hasMultipleParagraphs = paragraphs.length > 1;
  const needsExpandToggle =
    hasMultipleParagraphs ||
    descriptionText.length > 180 ||
    descriptionText.split(/\r?\n/).length > 3;

  const updateNotesText = (app.updateNotes || '').trim();
  const rawUpdatedAt = (app.updatedAt || '').trim();
  const formattedUpdateDate = (() => {
    if (!rawUpdatedAt) return '';
    const match = rawUpdatedAt.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const parsed = new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3])
      );
      if (!Number.isNaN(parsed.getTime())) {
        return new Intl.DateTimeFormat('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).format(parsed);
      }
    }
    return rawUpdatedAt;
  })();
  const hasWhatsNew = Boolean(updateNotesText || formattedUpdateDate);
  const whatsNewParagraphs = updateNotesText
    ? updateNotesText.split(/\r?\n\s*\r?\n/).filter((p) => p.trim().length > 0)
    : [];
  const whatsNewHasMultiple = whatsNewParagraphs.length > 1;
  const whatsNewNeedsToggle =
    whatsNewHasMultiple ||
    updateNotesText.length > 180 ||
    updateNotesText.split(/\r?\n/).length > 3;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Top App Bar */}
      <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-outline-variant">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to storefront"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onShare(app)}
            aria-label="Share app"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="max-w-4xl w-full mx-auto px-4 md:px-8 py-6 flex flex-col gap-6">
        {/* App Header */}
        <section className="flex items-start gap-4 md:gap-6">
          <img
            src={app.iconUrl || DEFAULT_ICON}
            alt={`${app.name} icon`}
            className="w-20 h-20 md:w-24 md:h-24 rounded-md object-cover border border-outline-variant shrink-0 bg-surface-container"
          />
          <div className="min-w-0 flex-1">
            <h1 className="font-headline text-[26px] md:text-[28px] font-bold text-on-surface leading-tight">
              {app.name}
            </h1>
            <p className="font-label text-[14px] font-semibold text-primary mt-1">
              {app.developer || 'Rayzen Studio'}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              {hasWeb && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant text-[12px] font-medium">
                  <Globe className="w-3.5 h-3.5 text-primary" />
                  <span>Web</span>
                </span>
              )}
              {hasApk && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant text-[12px] font-medium">
                  <Smartphone className="w-3.5 h-3.5 text-primary" />
                  <span>APK</span>
                </span>
              )}
            </div>
          </div>
        </section>

        {/* 3-Column Stats Bar */}
        <section
          aria-label="App specifications"
          className="grid grid-cols-3 divide-x divide-outline-variant rounded-md bg-surface-container border border-outline-variant py-4"
        >
          <div className="flex flex-col items-center justify-center px-2 text-center">
            <span className="font-label text-[12px] text-on-surface-variant">
              Platform
            </span>
            <span className="font-title text-[15px] font-semibold text-on-surface mt-1">
              {platformLabel}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center px-2 text-center">
            <span className="font-label text-[12px] text-on-surface-variant">
              Version
            </span>
            <span className="font-title text-[15px] font-semibold text-on-surface mt-1 tabular-nums">
              v{app.version}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center px-2 text-center">
            <span className="font-label text-[12px] text-on-surface-variant">
              Size
            </span>
            <span className="font-title text-[15px] font-semibold text-on-surface mt-1 tabular-nums">
              {sizeLabel}
            </span>
          </div>
        </section>

        {/* Dynamic Action Buttons + GitHub Card */}
        <section className="flex flex-col gap-2.5">
          <div
            className={`grid gap-2.5 ${
              hasWeb && hasApk ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {hasApk && (
              <button
                type="button"
                onClick={() => onInstallApk(app)}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full bg-primary text-on-primary font-label text-[14px] font-semibold hover:opacity-90 transition-opacity"
              >
                <Download className="w-4 h-4" />
                <span>Install APK</span>
              </button>
            )}
            {hasWeb && (
              <button
                type="button"
                onClick={() => onOpenWeb(app)}
                className={`w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full font-label text-[14px] font-semibold transition-colors ${
                  hasApk
                    ? 'border border-outline-variant bg-surface-container text-primary hover:bg-surface-container-high'
                    : 'bg-primary text-on-primary hover:opacity-90'
                }`}
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open Web</span>
              </button>
            )}
          </div>

          {Boolean(app.githubUrl?.trim()) && (
            <a
              href={app.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 rounded-md bg-surface-container border border-outline-variant px-4 py-3 min-h-[48px] hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <Github className="w-5 h-5 text-on-surface shrink-0" />
                <span className="font-label text-[14px] font-semibold text-on-surface">
                  View Source Code (GitHub)
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-on-surface-variant" />
            </a>
          )}
        </section>

        {/* Adaptive Screenshot Carousel */}
        <section aria-label="Screenshots" className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              Screenshots
            </h2>
            <span className="font-label text-[12px] text-on-surface-variant">
              Mobile &amp; Desktop
            </span>
          </div>

          {screenshots.length === 0 ? (
            <p className="text-[14px] text-on-surface-variant">
              No screenshots available yet.
            </p>
          ) : (
            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
              {screenshots.map((shot, i) => (
                <button
                  key={`${shot.url}-${i}`}
                  type="button"
                  onClick={() => handleOpenLightbox(shot.url)}
                  className={`shrink-0 h-72 ${
                    shot.ratio === '16:9' ? 'aspect-[16/9]' : 'aspect-[9/16]'
                  } rounded-md overflow-hidden border border-outline-variant bg-surface-container hover:border-primary transition-colors`}
                >
                  <img
                    src={shot.url}
                    alt={`${app.name} screenshot ${i + 1}`}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* What's New */}
        {hasWhatsNew && (
          <section className="rounded-lg bg-surface-container border border-outline-variant p-6 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary shrink-0" />
                <h2 className="font-headline text-[18px] font-semibold text-on-surface">
                  What&apos;s new?
                </h2>
              </div>
              <span className="font-label text-[12px] text-on-surface-variant tabular-nums">
                {formattedUpdateDate
                  ? `Updated ${formattedUpdateDate} • v${app.version}`
                  : `v${app.version}`}
              </span>
            </div>

            {updateNotesText ? (
              <>
                <p
                  className={`text-[14px] leading-relaxed text-on-surface-variant whitespace-pre-line ${
                    !isWhatsNewExpanded && whatsNewNeedsToggle ? 'line-clamp-4' : ''
                  }`}
                >
                  {isWhatsNewExpanded || !whatsNewHasMultiple
                    ? updateNotesText
                    : whatsNewParagraphs[0]}
                </p>
                {whatsNewNeedsToggle && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setIsWhatsNewExpanded((prev) => !prev)}
                      aria-expanded={isWhatsNewExpanded}
                      className="inline-flex items-center gap-1 font-label text-[13px] font-semibold text-primary hover:underline py-1"
                    >
                      <span>{isWhatsNewExpanded ? 'Show less' : 'Read more'}</span>
                      {isWhatsNewExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-[14px] leading-relaxed text-on-surface-variant">
                Updated to v{app.version}.
              </p>
            )}
          </section>
        )}

        {/* About This App */}
        <section className="rounded-lg bg-surface-container border border-outline-variant p-6 flex flex-col gap-3">
          <h2 className="font-headline text-[18px] font-semibold text-on-surface">
            About this app
          </h2>
          {!descriptionText ? (
            <p className="text-[14px] leading-relaxed text-on-surface-variant">
              No description provided.
            </p>
          ) : (
            <>
              <p
                className={`text-[14px] leading-relaxed text-on-surface-variant whitespace-pre-line ${
                  !isAboutExpanded && needsExpandToggle ? 'line-clamp-4' : ''
                }`}
              >
                {isAboutExpanded || !hasMultipleParagraphs
                  ? descriptionText
                  : firstParagraph}
              </p>
              {needsExpandToggle && (
                <div>
                  <button
                    type="button"
                    onClick={() => setIsAboutExpanded((prev) => !prev)}
                    aria-expanded={isAboutExpanded}
                    className="inline-flex items-center gap-1 font-label text-[13px] font-semibold text-primary hover:underline py-1"
                  >
                    <span>{isAboutExpanded ? 'Show less' : 'Read more'}</span>
                    {isAboutExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Screenshot Lightbox */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 bg-surface/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={handleCloseLightbox}
        >
          <button
            type="button"
            onClick={handleCloseLightbox}
            aria-label="Close screenshot"
            className="fixed top-4 right-4 w-10 h-10 rounded-full bg-surface-container border border-outline-variant text-on-surface flex items-center justify-center hover:bg-surface-container-high"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxSrc}
            alt="Expanded screenshot"
            className="max-h-[85vh] max-w-[92vw] rounded-lg border border-outline-variant object-contain"
          />
        </div>
      )}
    </div>
  );
}
