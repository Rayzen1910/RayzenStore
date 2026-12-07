import React, { useEffect, useRef, useState } from 'react';
import { X, Crosshair, RotateCcw, ZoomIn, Move } from 'lucide-react';

const PREVIEW_SIZE = 240;
const EXPORT_SIZE = 512;

export default function LogoCropModal({ imageSrc, fileName, onCancel, onApply }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [bgMode, setBgMode] = useState('transparent');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!imageSrc) {
      setLoadError(true);
      return;
    }
    setLoaded(false);
    setLoadError(false);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);

    const img = new Image();
    if (!imageSrc.startsWith('data:') && !imageSrc.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
    };
    img.onerror = () => {
      imgRef.current = null;
      setLoadError(true);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  useEffect(() => {
    if (!loaded || !imgRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imgRef.current;

    ctx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);

    if (bgMode === 'dark') {
      ctx.fillStyle = '#131314';
      ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    } else if (bgMode === 'white') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    }

    const naturalW = img.naturalWidth || img.width || PREVIEW_SIZE;
    const naturalH = img.naturalHeight || img.height || PREVIEW_SIZE;
    const baseScale = Math.max(PREVIEW_SIZE / naturalW, PREVIEW_SIZE / naturalH);
    const drawW = naturalW * baseScale * zoom;
    const drawH = naturalH * baseScale * zoom;
    const dx = PREVIEW_SIZE / 2 + offsetX - drawW / 2;
    const dy = PREVIEW_SIZE / 2 + offsetY - drawH / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }, [loaded, zoom, offsetX, offsetY, bgMode]);

  const handlePointerDown = (e) => {
    if (!loaded) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offsetX,
      origY: offsetY,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffsetX(Math.round(dragRef.current.origX + dx));
    setOffsetY(Math.round(dragRef.current.origY + dy));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleReset = () => {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
  };

  const handleCenter = () => {
    setOffsetX(0);
    setOffsetY(0);
  };

  const handleApply = async () => {
    if (!imgRef.current || applying) return;
    setApplying(true);
    try {
      const img = imgRef.current;
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = EXPORT_SIZE;
      exportCanvas.height = EXPORT_SIZE;
      const ctx = exportCanvas.getContext('2d');

      if (bgMode === 'dark') {
        ctx.fillStyle = '#131314';
        ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);
      } else if (bgMode === 'white') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);
      }

      const ratio = EXPORT_SIZE / PREVIEW_SIZE;
      const naturalW = img.naturalWidth || img.width || PREVIEW_SIZE;
      const naturalH = img.naturalHeight || img.height || PREVIEW_SIZE;
      const baseScale = Math.max(PREVIEW_SIZE / naturalW, PREVIEW_SIZE / naturalH);
      const drawW = naturalW * baseScale * zoom * ratio;
      const drawH = naturalH * baseScale * zoom * ratio;
      const dx = EXPORT_SIZE / 2 + offsetX * ratio - drawW / 2;
      const dy = EXPORT_SIZE / 2 + offsetY * ratio - drawH / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, drawW, drawH);

      const blob = await new Promise((resolve, reject) => {
        try {
          exportCanvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to render logo image'))),
            'image/png',
            0.95
          );
        } catch (err) {
          reject(err);
        }
      });

      const baseName = (fileName || 'logo').replace(/\.[^/.]+$/, '');
      const croppedFile = new File([blob], `${baseName}.png`, { type: 'image/png' });
      await onApply(croppedFile);
    } catch (err) {
      await onApply(null, err);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-surface/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && !applying && onCancel()}
    >
      <div className="w-full max-w-md rounded-xl bg-surface-container border border-outline-variant text-on-surface shadow-2xl overflow-hidden flex flex-col">
        <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant bg-surface-container-high">
          <div>
            <h3 className="font-headline text-[16px] font-semibold text-on-surface">
              Adjust Logo
            </h3>
            <p className="text-[12px] text-on-surface-variant">
              Drag to center and zoom to fit the square icon.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={applying}
            aria-label="Close logo editor"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="p-5 flex flex-col items-center gap-4">
          {loadError ? (
            <div className="w-[240px] h-[240px] rounded-md border border-outline-variant bg-surface flex items-center justify-center text-center p-4 text-[13px] text-error">
              Unable to load this image for editing. Try uploading a new file.
            </div>
          ) : (
            <div className="relative w-[240px] h-[240px] rounded-md border border-outline-variant overflow-hidden bg-[linear-gradient(45deg,#1e1f22_25%,transparent_25%),linear-gradient(-45deg,#1e1f22_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#1e1f22_75%),linear-gradient(-45deg,transparent_75%,#1e1f22_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0] bg-surface select-none">
              <canvas
                ref={canvasRef}
                width={PREVIEW_SIZE}
                height={PREVIEW_SIZE}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
              />
              {/* Subtle center alignment guides */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute inset-y-0 left-1/2 w-px bg-primary/25" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-primary/25" />
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="w-full flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-on-surface-variant">
                  <ZoomIn className="w-3.5 h-3.5 text-primary" />
                  Scale
                </span>
                <span className="text-primary font-semibold tabular-nums">
                  {zoom.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min="0.4"
                max="4"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="inline-flex items-center gap-1 text-on-surface-variant">
                    <Move className="w-3 h-3 text-primary" />
                    Pos X
                  </span>
                  <span className="text-on-surface-variant tabular-nums">{offsetX}px</span>
                </div>
                <input
                  type="range"
                  min="-160"
                  max="160"
                  step="1"
                  value={offsetX}
                  onChange={(e) => setOffsetX(parseInt(e.target.value, 10))}
                  className="w-full accent-primary cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="inline-flex items-center gap-1 text-on-surface-variant">
                    <Move className="w-3 h-3 text-primary" />
                    Pos Y
                  </span>
                  <span className="text-on-surface-variant tabular-nums">{offsetY}px</span>
                </div>
                <input
                  type="range"
                  min="-160"
                  max="160"
                  step="1"
                  value={offsetY}
                  onChange={(e) => setOffsetY(parseInt(e.target.value, 10))}
                  className="w-full accent-primary cursor-pointer"
                />
              </label>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] text-on-surface-variant mr-1">Bg:</span>
                {[
                  { id: 'transparent', label: 'None' },
                  { id: 'dark', label: 'Dark' },
                  { id: 'white', label: 'White' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBgMode(opt.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                      bgMode === opt.id
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCenter}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  Center
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-on-surface-variant hover:text-on-surface"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-outline-variant bg-surface-container-high">
          <button
            type="button"
            onClick={onCancel}
            disabled={applying}
            className="px-4 py-2 rounded-full text-on-surface-variant hover:bg-surface-container font-label text-[13px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={!loaded || loadError || applying}
            className="px-5 py-2 rounded-full bg-primary text-on-primary hover:opacity-90 disabled:opacity-50 font-label text-[13px] font-semibold"
          >
            {applying ? 'Applying...' : 'Apply & Use Logo'}
          </button>
        </footer>
      </div>
    </div>
  );
}
