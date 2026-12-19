import React, { useState } from 'react';
import {
  FlipHorizontal2,
  FlipVertical2,
  ImageOff,
  Maximize2,
  Moon,
  RotateCw,
  RotateCcw,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
  Layers,
} from 'lucide-react';
import { VisualDiagramRenderer } from './VisualDiagramRenderer';
import { safeImageUrl } from '@/src/lib/visualDiagrams/geometryMath';
import type { QuestionVisualType, VisualDiagramSpec } from '@/src/lib/visualDiagrams/types';

export interface VisualDiagramViewerProps {
  visualType?: QuestionVisualType | null;
  visualData?: VisualDiagramSpec | null;
  imageUrl?: string | null;
  imageAltText?: string | null;
  compact?: boolean;
  showInteractiveControls?: boolean;
}

export const VisualDiagramViewer: React.FC<VisualDiagramViewerProps> = ({
  visualType,
  visualData,
  imageUrl,
  imageAltText,
  compact = false,
  showInteractiveControls = true,
}) => {
  const [zoom, setZoom] = useState(1);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [fullscreen, setFullscreen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [unfoldStep, setUnfoldStep] = useState(0);

  const hasSvg = visualType === 'SVG_GENERATOR' && visualData && typeof visualData === 'object' && 'generator' in visualData;
  const validatedImgUrl = visualType === 'IMAGE_ASSET' ? safeImageUrl(imageUrl) : null;

  if (!hasSvg && !validatedImgUrl && visualType !== 'IMAGE_ASSET') {
    return null;
  }

  const isTransform = hasSvg && visualData.generator === 'TRANSFORM_VIEW';
  const isPaperFold = hasSvg && visualData.generator === 'PAPER_FOLD_CUT';
  const maxUnfoldSteps = isPaperFold ? visualData.folds.length : 0;

  const resetAll = () => {
    setZoom(1);
    setRotationDeg(0);
    setFlipX(false);
    setFlipY(false);
    setUnfoldStep(0);
  };

  const renderGraphic = (inModal = false) => {
    if (hasSvg) {
      return (
        <div
          className="transition-transform duration-150 ease-out"
          style={{
            transform: `scale(${inModal ? Math.max(zoom, 1) : zoom})`,
            transformOrigin: 'top center',
          }}
        >
          <VisualDiagramRenderer
            spec={visualData}
            theme={theme}
            altText={imageAltText}
            interactiveRotationDeg={rotationDeg}
            interactiveFlipX={flipX}
            interactiveFlipY={flipY}
            unfoldStep={unfoldStep}
          />
        </div>
      );
    }

    if (!validatedImgUrl || imgError) {
      return (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
          <ImageOff className="h-6 w-6 text-slate-400" />
          <p className="text-xs font-medium text-slate-600">
            Diagram image unavailable. Use the question description or report this item to a trainer.
          </p>
          {imageAltText && (
            <p className="max-w-md text-[11px] text-slate-500">Description: {imageAltText}</p>
          )}
        </div>
      );
    }

    return (
      <img
        src={validatedImgUrl}
        alt={imageAltText || 'Aptitude question diagram'}
        onError={() => setImgError(true)}
        className="mx-auto max-h-[340px] w-auto max-w-full rounded-lg object-contain transition-transform duration-150"
        style={{
          transform: `scale(${zoom}) rotate(${rotationDeg}deg) scaleX(${flipX ? -1 : 1}) scaleY(${flipY ? -1 : 1})`,
        }}
      />
    );
  };

  return (
    <>
      <div
        className={`rounded-xl border transition-colors ${
          theme === 'dark' ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-slate-50/80'
        } ${compact ? 'p-2' : 'p-3'}`}
      >
        {/* Compact toolbar */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
          <span
            className={`text-[11px] font-semibold tracking-wide uppercase ${
              theme === 'dark' ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {hasSvg ? visualData.generator.replace(/_/g, ' ') : 'Visual Figure'}
          </span>

          <div className="flex flex-wrap items-center gap-1">
            {showInteractiveControls && isTransform && (
              <>
                <button
                  type="button"
                  onClick={() => setRotationDeg((d) => (d + 90) % 360)}
                  title="Rotate 90° clockwise"
                  aria-label="Rotate diagram 90 degrees clockwise"
                  className="inline-flex h-6 items-center gap-1 rounded border border-slate-300 bg-white px-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                >
                  <RotateCw className="h-3 w-3" />
                  <span className="hidden sm:inline">90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipX((v) => !v)}
                  title="Flip horizontally (mirror)"
                  aria-label="Flip diagram horizontally"
                  className={`inline-flex h-6 items-center rounded border px-1.5 text-[11px] font-medium ${
                    flipX
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <FlipHorizontal2 className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setFlipY((v) => !v)}
                  title="Flip vertically (water)"
                  aria-label="Flip diagram vertically"
                  className={`inline-flex h-6 items-center rounded border px-1.5 text-[11px] font-medium ${
                    flipY
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <FlipVertical2 className="h-3 w-3" />
                </button>
              </>
            )}

            {showInteractiveControls && isPaperFold && maxUnfoldSteps > 0 && (
              <button
                type="button"
                onClick={() => setUnfoldStep((s) => (s >= maxUnfoldSteps ? 0 : s + 1))}
                title="Preview unfolding step"
                aria-label="Toggle paper unfold preview step"
                className={`inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[11px] font-medium ${
                  unfoldStep > 0
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Layers className="h-3 w-3" />
                <span>{unfoldStep > 0 ? `Unfold ${unfoldStep}/${maxUnfoldSteps}` : 'Unfold'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.25) * 100) / 100))}
              title="Zoom out"
              aria-label="Zoom out diagram"
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            >
              <ZoomOut className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2, Math.round((z + 0.25) * 100) / 100))}
              title="Zoom in"
              aria-label="Zoom in diagram"
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            >
              <ZoomIn className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={resetAll}
              title="Reset view"
              aria-label="Reset diagram view"
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
            {hasSvg && (
              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                title={theme === 'light' ? 'Dark diagram theme' : 'Light diagram theme'}
                aria-label="Toggle diagram light or dark theme"
                className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              >
                {theme === 'light' ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              title="Inspect fullscreen"
              aria-label="Open diagram fullscreen"
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Diagram viewport */}
        <div
          className={`overflow-auto rounded-lg ${compact ? 'max-h-[240px]' : 'max-h-[340px]'}`}
          style={{ maxWidth: '100%' }}
        >
          {renderGraphic(false)}
        </div>
      </div>

      {/* Fullscreen inspect overlay (mobile-friendly) */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={imageAltText || 'Fullscreen diagram inspector'}
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {hasSvg ? visualData.title : 'Diagram Inspector'}
                </p>
                {imageAltText && (
                  <p className="truncate text-[11px] text-slate-500">{imageAltText}</p>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.25) * 100) / 100))}
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[40px] text-center text-xs font-medium text-slate-700">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.25, Math.round((z + 0.25) * 100) / 100))}
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreen(false)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
                  aria-label="Close fullscreen diagram"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div
              className={`flex-1 overflow-auto p-4 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'
              }`}
            >
              {renderGraphic(true)}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
