import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function ScreenshotLightbox({
  screenshots,
  initialIndex,
  appName,
  onClose,
}) {
  const safeInitial = Math.max(
    0,
    Math.min((screenshots?.length || 1) - 1, Number(initialIndex) || 0)
  );
  const [currentIndex, setCurrentIndex] = useState(safeInitial);
  const carouselRef = useRef(null);
  const currentIndexRef = useRef(safeInitial);
  const readyRef = useRef(false);
  const dragStartXRef = useRef(null);
  const justDraggedRef = useRef(false);

  const total = screenshots?.length || 0;

  useLayoutEffect(() => {
    const el = carouselRef.current;
    if (!el || total === 0) return;
    const clamped = Math.max(0, Math.min(total - 1, Number(initialIndex) || 0));
    readyRef.current = false;
    el.scrollLeft = clamped * el.clientWidth;
    currentIndexRef.current = clamped;
    setCurrentIndex(clamped);
    const raf = requestAnimationFrame(() => {
      readyRef.current = true;
    });
    return () => cancelAnimationFrame(raf);
  }, [initialIndex, total]);

  const scrollToSlide = useCallback(
    (index) => {
      if (total === 0) return;
      const clamped = Math.max(0, Math.min(total - 1, index));
      currentIndexRef.current = clamped;
      setCurrentIndex(clamped);
      const el = carouselRef.current;
      if (el) {
        el.scrollTo({
          left: clamped * el.clientWidth,
          behavior: 'smooth',
        });
      }
    },
    [total]
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToSlide(currentIndexRef.current - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollToSlide(currentIndexRef.current + 1);
      }
    };

    const onResize = () => {
      const el = carouselRef.current;
      if (!el) return;
      readyRef.current = false;
      el.scrollLeft = currentIndexRef.current * el.clientWidth;
      requestAnimationFrame(() => {
        readyRef.current = true;
      });
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [onClose, scrollToSlide]);

  if (!screenshots || total === 0) return null;

  const handleScroll = () => {
    if (!readyRef.current) return;
    const el = carouselRef.current;
    if (!el || el.clientWidth <= 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(total - 1, next));
    if (clamped !== currentIndexRef.current) {
      currentIndexRef.current = clamped;
      setCurrentIndex(clamped);
    }
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    dragStartXRef.current = e.clientX;
    justDraggedRef.current = false;
  };

  const handleMouseUp = (e) => {
    if (dragStartXRef.current === null) return;
    const delta = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (Math.abs(delta) > 45) {
      justDraggedRef.current = true;
      setTimeout(() => {
        justDraggedRef.current = false;
      }, 60);
      if (delta < 0) {
        scrollToSlide(currentIndexRef.current + 1);
      } else {
        scrollToSlide(currentIndexRef.current - 1);
      }
    }
  };

  const handleBackdropClick = () => {
    if (justDraggedRef.current) return;
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${appName || 'App'} screenshots`}
      className="fixed inset-0 z-50 bg-surface/95 backdrop-blur-sm flex flex-col select-none"
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      {/* Top Bar */}
      <div className="pointer-events-none fixed top-0 inset-x-0 z-20 flex items-center justify-between p-4">
        {total > 1 ? (
          <span className="pointer-events-auto px-3 py-1.5 rounded-full bg-surface-container/90 border border-outline-variant font-label text-[12px] font-semibold text-on-surface tabular-nums">
            {currentIndex + 1} / {total}
          </span>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close screenshot"
          className="pointer-events-auto w-11 h-11 rounded-full bg-surface-container/90 border border-outline-variant text-on-surface flex items-center justify-center hover:bg-surface-container-high transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Swipeable Horizontal Track */}
      <div
        ref={carouselRef}
        onScroll={handleScroll}
        className="flex-1 w-full flex overflow-x-auto snap-x snap-mandatory no-scrollbar overscroll-x-contain touch-pan-x"
      >
        {screenshots.map((shot, i) => (
          <div
            key={`${shot.url}-${i}`}
            onClick={handleBackdropClick}
            className="w-full h-full shrink-0 snap-center flex items-center justify-center px-4 py-16 sm:px-16"
          >
            <img
              src={shot.url}
              alt={`${appName || 'App'} screenshot ${i + 1}`}
              draggable={false}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] max-w-[92vw] sm:max-w-[82vw] rounded-lg border border-outline-variant object-contain bg-surface-container shadow-2xl"
            />
          </div>
        ))}
      </div>

      {/* Desktop Prev / Next Arrow Buttons */}
      {total > 1 && currentIndex > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            scrollToSlide(currentIndex - 1);
          }}
          aria-label="Previous screenshot"
          className="hidden sm:flex fixed left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-surface-container/90 border border-outline-variant text-on-surface items-center justify-center hover:bg-surface-container-high transition-colors shadow-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      {total > 1 && currentIndex < total - 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            scrollToSlide(currentIndex + 1);
          }}
          aria-label="Next screenshot"
          className="hidden sm:flex fixed right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-surface-container/90 border border-outline-variant text-on-surface items-center justify-center hover:bg-surface-container-high transition-colors shadow-lg"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* Bottom Slide Dots */}
      {total > 1 && (
        <div className="pointer-events-none fixed bottom-5 inset-x-0 z-20 flex items-center justify-center">
          <div className="pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-full bg-surface-container/85 border border-outline-variant">
            {screenshots.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollToSlide(i);
                }}
                aria-label={`View screenshot ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === currentIndex
                    ? 'w-5 bg-primary'
                    : 'w-2 bg-on-surface-variant/40 hover:bg-on-surface-variant/70'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
