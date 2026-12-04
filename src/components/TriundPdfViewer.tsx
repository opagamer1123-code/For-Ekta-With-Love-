import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  ExternalLink,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  Scroll,
  RotateCcw,
} from 'lucide-react';
import { TRIUND_PDF_URL, TRIUND_PDF_TITLE } from '../services/triundMedia';
import { paperFlipAudio } from '../services/paperSound';

// Configure self-hosted PDF.js worker bundled by Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface PdfPageCanvasProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  totalPages: number;
  containerWidth: number;
  zoom: number;
}

const PdfPageCanvas: React.FC<PdfPageCanvasProps> = ({
  pdfDoc,
  pageNumber,
  totalPages,
  containerWidth,
  zoom,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeTaskRef = useRef<ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']> | null>(null);
  const [isRendering, setIsRendering] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const renderPage = async () => {
      const canvas = canvasRef.current;
      if (!canvas || containerWidth <= 0) return;
      setIsRendering(true);

      // Ensure any prior render on this canvas finishes cancelling before starting a new render
      if (activeTaskRef.current) {
        try {
          activeTaskRef.current.cancel();
          await activeTaskRef.current.promise.catch(() => {});
        } catch {
          // ignore cancellation errors
        }
        activeTaskRef.current = null;
      }

      if (cancelled) return;

      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const maxDisplayWidth = Math.max(230, Math.min(containerWidth - 12, 760));
        const fitScale = maxDisplayWidth / baseViewport.width;
        const displayScale = fitScale * zoom;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

        const cssViewport = page.getViewport({ scale: displayScale });
        const renderViewport = page.getViewport({ scale: displayScale * dpr });

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const task = page.render({
          canvasContext: ctx,
          viewport: renderViewport,
          canvas,
        });
        activeTaskRef.current = task;

        await task.promise;
        if (activeTaskRef.current === task) {
          activeTaskRef.current = null;
        }
        if (!cancelled) {
          setIsRendering(false);
        }
      } catch (err: unknown) {
        if (!cancelled && (err as { name?: string })?.name !== 'RenderingCancelledException') {
          setIsRendering(false);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (activeTaskRef.current) {
        try {
          activeTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [pdfDoc, pageNumber, containerWidth, zoom]);

  return (
    <figure className="flex flex-col items-center w-full animate-in fade-in duration-300">
      <div className="relative bg-[#FFFDF9] rounded-2xl border border-[#C7A66A]/35 shadow-[0_12px_34px_rgba(90,53,69,0.09)] overflow-hidden">
        {isRendering && (
          <div className="absolute inset-0 bg-[#FFFDF9]/80 flex items-center justify-center z-10">
            <Loader2 className="w-5 h-5 animate-spin text-[#A64D68]" />
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="block max-w-none"
          aria-label={`${TRIUND_PDF_TITLE} — Page ${pageNumber} of ${totalPages}`}
        />
      </div>
      <figcaption className="mt-2.5 text-xs font-letter italic text-[#9A7866] tabular-nums">
        Page {pageNumber} of {totalPages} · {TRIUND_PDF_TITLE}
      </figcaption>
    </figure>
  );
};

export const TriundPdfViewer: React.FC = () => {
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [viewMode, setViewMode] = useState<'all' | 'single'>('all');
  const [activePage, setActivePage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [modalZoom, setModalZoom] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const modalStageRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [containerWidth, setContainerWidth] = useState(640);
  const [modalWidth, setModalWidth] = useState(800);

  // Load original PDF document unmodified
  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError(null);

    const loadingTask = pdfjsLib.getDocument({ url: TRIUND_PDF_URL });
    loadingTask.promise
      .then((doc) => {
        if (!active) {
          void doc.cleanup();
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('PDF.js load warning:', err);
        if (active) {
          setLoadError(
            'Inline preview could not initialize on this browser. You can open the full original PDF directly below.'
          );
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      void loadingTask.destroy();
    };
  }, []);

  // Track responsive container width cleanly
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.floor(el.clientWidth);
      if (next > 0) setContainerWidth(next);
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Track fullscreen modal stage width
  useEffect(() => {
    if (!isFullscreenOpen) return;
    const el = modalStageRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.floor(el.clientWidth);
      if (next > 0) setModalWidth(next);
    };

    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [isFullscreenOpen]);

  // Close fullscreen modal on Escape and lock background body scroll while open
  useEffect(() => {
    if (!isFullscreenOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreenOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreenOpen]);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  const handleSelectPageNumber = (pageNum: number) => {
    const direction = pageNum >= activePage ? 'next' : 'prev';
    try {
      paperFlipAudio.play(direction);
    } catch {
      // safe fallback
    }
    setActivePage(pageNum);
    if (viewMode === 'all') {
      pageRefs.current[pageNum]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleTurnSinglePage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > numPages || nextPage === activePage) return;
    const direction = nextPage > activePage ? 'next' : 'prev';
    try {
      paperFlipAudio.play(direction);
    } catch {
      // safe fallback
    }
    setActivePage(nextPage);
  };

  const pageNumbers = Array.from({ length: numPages || 2 }, (_, i) => i + 1);

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center">
      {/* Top Bar Matching PageTurnBook.tsx (Numbered Rose Page Circles + Controls + Script Label) */}
      <div className="w-full flex items-center justify-between gap-2.5 mb-4 px-2 flex-wrap">
        {/* Numbered Page Circles — Identical to My Letter's 5-Page Interface */}
        <div className="flex items-center gap-1.5 py-1">
          {pageNumbers.map((pageNum) => {
            const isCurrent = viewMode === 'single' ? pageNum === activePage : pageNum === activePage;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => handleSelectPageNumber(pageNum)}
                className={`transition-all duration-300 rounded-full flex items-center justify-center cursor-pointer tabular-nums ${
                  isCurrent
                    ? 'w-8 h-8 sm:w-9 sm:h-9 bg-[#A64D68] text-white text-xs font-semibold shadow-md scale-105'
                    : 'w-7 h-7 sm:w-8 sm:h-8 bg-[#FFF8ED] border border-[#F8DCE5] text-[#9A817B] text-xs hover:border-[#A64D68] hover:text-[#A64D68]'
                }`}
                title={`Jump to Page ${pageNum} of ${TRIUND_PDF_TITLE}`}
                aria-label={`Jump to Page ${pageNum} of ${TRIUND_PDF_TITLE}`}
                aria-current={isCurrent ? 'page' : undefined}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        {/* Interactive Reader Controls */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* View Mode Segmented Switch */}
          {numPages > 1 && (
            <div
              className="inline-flex items-center p-0.5 rounded-full bg-[#F8F0E5] border border-[#C7A66A]/30"
              role="group"
              aria-label="PDF page view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'all'
                    ? 'bg-[#693D50] text-[#FFF8ED] shadow-2xs'
                    : 'text-[#693D50]/80 hover:text-[#693D50]'
                }`}
              >
                All Pages
              </button>
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'single'
                    ? 'bg-[#693D50] text-[#FFF8ED] shadow-2xs'
                    : 'text-[#693D50]/80 hover:text-[#693D50]'
                }`}
              >
                Page by Page
              </button>
            </div>
          )}

          {/* Subtle Zoom Controls */}
          {pdfDoc && (
            <div className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#FFFDF9] border border-[#C7A66A]/30">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 0.7}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#693D50] hover:bg-[#F8F0E5] disabled:opacity-35 transition-colors cursor-pointer"
                aria-label="Zoom out PDF"
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1 text-[11px] font-medium text-[#693D50] tabular-nums select-none">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 1.8}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#693D50] hover:bg-[#F8F0E5] disabled:opacity-35 transition-colors cursor-pointer"
                aria-label="Zoom in PDF"
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {zoom !== 1 && (
                <button
                  type="button"
                  onClick={handleResetZoom}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#9A7866] hover:text-[#693D50] hover:bg-[#F8F0E5] transition-colors cursor-pointer"
                  aria-label="Reset zoom"
                  title="Reset zoom"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          <span className="font-handwriting text-base text-[#A64D68] pl-1 hidden sm:inline">
            Prayer Letter
          </span>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* VINTAGE BOOK & PARCHMENT LETTER CONTAINER (EXACT PageTurnBook MATCH)  */}
      {/* ===================================================================== */}
      <div className="w-full max-w-full relative py-2 rounded-3xl">
        {/* Book Outer Spine & Hardcover Rose-Blush Shadow (Identical to PageTurnBook.tsx) */}
        <div
          className="absolute -inset-1.5 sm:-inset-2.5 bg-gradient-to-r from-[#D8B4C0]/50 via-[#E8CBD4]/30 to-[#FAF0F4]/40 rounded-[28px] sm:rounded-[34px] shadow-[0_18px_45px_rgba(90,53,69,0.14)] -z-10"
          aria-hidden="true"
        />

        {/* Left Book Spine Crease Shadow (Identical to PageTurnBook.tsx) */}
        <div
          className="absolute left-0 top-2 bottom-2 w-7 sm:w-10 bg-gradient-to-r from-[rgba(90,53,69,0.10)] via-[rgba(90,53,69,0.03)] to-transparent rounded-l-3xl z-20 pointer-events-none"
          aria-hidden="true"
        />

        {/* Corner Botanical Rose Flourishes (Identical to PageTurnBook.tsx) */}
        <div
          className="absolute top-5 left-5 w-10 h-10 opacity-30 text-[#A64D68] pointer-events-none z-20"
          aria-hidden="true"
        >
          <svg viewBox="0 0 40 40" fill="currentColor">
            <path d="M5,5 Q20,6 20,20 Q6,20 5,5 Z" />
            <path d="M12,5 Q25,12 20,25 Q10,18 12,5 Z" opacity="0.6" />
          </svg>
        </div>
        <div
          className="absolute top-5 right-5 w-10 h-10 opacity-30 text-[#A64D68] scale-x-[-1] pointer-events-none z-20"
          aria-hidden="true"
        >
          <svg viewBox="0 0 40 40" fill="currentColor">
            <path d="M5,5 Q20,6 20,20 Q6,20 5,5 Z" />
            <path d="M12,5 Q25,12 20,25 Q10,18 12,5 Z" opacity="0.6" />
          </svg>
        </div>

        {/* Vintage Parchment Sheet Body */}
        <div className="w-full vintage-parchment-paper rounded-3xl p-5 sm:p-8 md:p-10 relative overflow-hidden shadow-inner">
          {/* Subtle Rose Watermark in Bottom Right (Identical to PageTurnBook.tsx) */}
          <div
            className="absolute right-6 bottom-12 w-32 h-32 opacity-10 pointer-events-none text-[#A64D68]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 100 100" fill="currentColor">
              <path d="M50 15 C45 25, 30 25, 35 40 C40 55, 60 55, 65 40 C70 25, 55 25, 50 15 Z" />
              <path
                d="M35 40 C20 45, 20 65, 35 75 C50 85, 65 80, 75 70 C85 60, 80 45, 65 40"
                opacity="0.7"
              />
              <path d="M50 75 Q50 95 48 98" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
          </div>

          {/* Stationery Header Inside the Letter Sheet (Matching PageTurnBook.tsx) */}
          <div className="mb-6 sm:mb-8 pb-3 sm:pb-4 border-b border-[#C7A66A]/20 flex flex-col gap-1 relative z-10">
            <div className="flex items-center justify-between gap-3 mb-1">
              <span className="font-editorial text-lg sm:text-xl text-[#693D50] tracking-wide inline-flex items-center gap-2 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C7A66A]" aria-hidden="true" />
                {viewMode === 'single' ? `Page ${activePage}` : 'Original Prayer Letter'}
              </span>
              <span className="text-xs font-editorial italic text-[#9A7866] tabular-nums">
                {numPages > 0
                  ? viewMode === 'single'
                    ? `${activePage} of ${numPages}`
                    : `${numPages} ${numPages === 1 ? 'Page' : 'Pages'}`
                  : 'Original PDF'}
              </span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="font-editorial text-2xl sm:text-3xl text-[#693D50] font-normal tracking-tight">
                  {TRIUND_PDF_TITLE}
                </h3>
                <p className="font-letter italic text-xs sm:text-sm text-[#9A7866]">
                  Preserved exactly as written and offered at Triund Hanuman Temple
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreenOpen(true)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full text-xs font-medium text-[#693D50] bg-[#FFFDF9] hover:bg-[#F8F0E5] border border-[#C7A66A]/45 shadow-2xs hover:shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
                aria-label="Open full PDF viewer"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#C7A66A]" aria-hidden="true" />
                <span>Open Full PDF</span>
              </button>
            </div>
          </div>

          {/* Rendered Original PDF Pages */}
          <div ref={stageRef} className="relative z-10 w-full overflow-x-auto">
            {isLoading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="w-6 h-6 animate-spin text-[#A64D68]" />
                <p className="font-letter italic text-sm text-[#9A7866]">
                  Unfolding “{TRIUND_PDF_TITLE}”...
                </p>
              </div>
            ) : loadError || !pdfDoc ? (
              <div className="py-6 max-w-lg mx-auto text-center space-y-4">
                <p className="font-letter text-sm text-[#693D50] leading-relaxed">{loadError}</p>
                <object
                  data={TRIUND_PDF_URL}
                  type="application/pdf"
                  className="w-full h-[520px] rounded-2xl border border-[#C7A66A]/35 bg-[#FFFDF9]"
                  aria-label={TRIUND_PDF_TITLE}
                >
                  <p className="p-6 text-sm text-[#693D50]">
                    Please tap “Open Full PDF” below to read the original prayer letter.
                  </p>
                </object>
              </div>
            ) : viewMode === 'all' ? (
              <div className="space-y-8 w-fit min-w-full mx-auto">
                {pageNumbers.map((pageNum) => (
                  <div
                    key={pageNum}
                    ref={(el) => {
                      pageRefs.current[pageNum] = el;
                    }}
                    className="w-fit mx-auto"
                  >
                    <PdfPageCanvas
                      pdfDoc={pdfDoc}
                      pageNumber={pageNum}
                      totalPages={numPages}
                      containerWidth={containerWidth}
                      zoom={zoom}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="w-fit min-w-full mx-auto flex justify-center">
                <div className="w-fit mx-auto">
                  <PdfPageCanvas
                    pdfDoc={pdfDoc}
                    pageNumber={activePage}
                    totalPages={numPages}
                    containerWidth={containerWidth}
                    zoom={zoom}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Persistent Book Controls Bar Matching PageTurnBook.tsx */}
      {viewMode === 'single' && numPages > 1 && (
        <div className="w-full mt-5 pt-4 border-t border-[#F8DCE5]/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleTurnSinglePage(activePage - 1)}
            disabled={activePage <= 1}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#C7A66A]/35 hover:border-[#C7A66A] text-[#693D50] hover:bg-[#F8F0E5] text-xs sm:text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Page</span>
          </button>

          <span className="text-xs font-editorial uppercase tracking-wider text-[#9A7866] tabular-nums">
            Page {activePage} of {numPages}
          </span>

          <button
            type="button"
            onClick={() => handleTurnSinglePage(activePage + 1)}
            disabled={activePage >= numPages}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-xl bg-[#693D50] hover:bg-[#573142] text-[#FFF8ED] text-xs sm:text-sm font-medium shadow-sm transition-all border border-[#C7A66A]/30 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Next Page ♡</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bottom Keepsake PDF Action Strip Matching LoveLetter.tsx */}
      <div className="mt-7 flex flex-col items-center justify-center gap-3 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsFullscreenOpen(true)}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full text-xs sm:text-sm font-serif font-medium text-[#5A3545] bg-[#FFFDF8] hover:bg-[#FFF5F8] border border-[#C7A66A]/80 shadow-2xs hover:shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Scroll className="w-4 h-4 text-[#C7A66A]" aria-hidden="true" />
            <span>Open Full PDF Reader ♡</span>
          </button>

          <a
            href={TRIUND_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full text-xs font-medium text-[#693D50] bg-[#F8F0E5] hover:bg-[#F4DDE1] border border-[#C7A66A]/35 transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#C7A66A]" aria-hidden="true" />
            <span>Open Original PDF</span>
          </a>

          <a
            href={TRIUND_PDF_URL}
            download="A Prayer to Hanuman Dada.pdf"
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full text-xs font-medium text-[#693D50] bg-[#FFFDF9] hover:bg-[#F8F0E5] border border-[#C7A66A]/35 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#C7A66A]" aria-hidden="true" />
            <span>Download PDF</span>
          </a>
        </div>

        <p className="text-xs text-[#9A817B] font-letter italic">
          An original prayer preserved across {numPages || 2} pages · Take your time reading every word
        </p>
      </div>

      {/* Warm Vintage Stationery Fullscreen PDF Reader Modal (Portaled to body) */}
      {isFullscreenOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Full PDF Reader — ${TRIUND_PDF_TITLE}`}
            className="fixed inset-0 z-[9999] bg-[#2B1D24]/60 backdrop-blur-xs flex flex-col animate-in fade-in duration-200 p-0 sm:p-4"
            onClick={() => setIsFullscreenOpen(false)}
          >
            <div
              className="w-full max-w-4xl mx-auto flex-1 flex flex-col bg-[#FFF8ED] sm:rounded-3xl border border-[#C7A66A]/45 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Warm Ivory Modal Header */}
              <div className="px-4 sm:px-6 py-3.5 bg-[#FFFDF9] border-b border-[#C7A66A]/25 flex items-center justify-between gap-3 shrink-0 flex-wrap">
                <div className="min-w-0">
                  <h4 className="font-editorial text-lg sm:text-xl text-[#693D50] truncate">
                    {TRIUND_PDF_TITLE}
                  </h4>
                  <p className="text-xs text-[#9A7866] font-letter italic tabular-nums">
                    Original Prayer Letter · {numPages || 2} Pages
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {pdfDoc && (
                    <div className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#FFF8ED] border border-[#C7A66A]/35">
                      <button
                        type="button"
                        onClick={() => setModalZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                        disabled={modalZoom <= 0.75}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#693D50] hover:bg-[#F8F0E5] disabled:opacity-35 transition-colors cursor-pointer"
                        aria-label="Zoom out fullscreen PDF"
                      >
                        <ZoomOut className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-1 text-[11px] font-medium text-[#693D50] tabular-nums select-none">
                        {Math.round(modalZoom * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setModalZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
                        disabled={modalZoom >= 2}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[#693D50] hover:bg-[#F8F0E5] disabled:opacity-35 transition-colors cursor-pointer"
                        aria-label="Zoom in fullscreen PDF"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <a
                    href={TRIUND_PDF_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#C7A66A]/40 bg-[#FFF8ED] hover:bg-[#F8F0E5] text-xs font-medium text-[#693D50] transition-colors whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#C7A66A]" />
                    <span>Open in New Tab</span>
                  </a>

                  <a
                    href={TRIUND_PDF_URL}
                    download="A Prayer to Hanuman Dada.pdf"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#693D50] hover:bg-[#573142] text-[#FFF8ED] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-[#E6CA85]" />
                    <span>Download</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setIsFullscreenOpen(false)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#693D50] hover:bg-[#F8F0E5] transition-colors cursor-pointer"
                    aria-label="Close full PDF reader"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Fullscreen Scrollable Pages on Warm Cream Paper */}
              <div ref={modalStageRef} className="flex-1 overflow-auto px-3 sm:px-6 py-6 sm:py-8">
                {pdfDoc ? (
                  <div className="w-fit min-w-full mx-auto space-y-8">
                    {pageNumbers.map((pageNum) => (
                      <div key={`fs-${pageNum}`} className="w-fit mx-auto">
                        <PdfPageCanvas
                          pdfDoc={pdfDoc}
                          pageNumber={pageNum}
                          totalPages={numPages}
                          containerWidth={Math.min(modalWidth, 840)}
                          zoom={modalZoom}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="max-w-3xl mx-auto h-full min-h-[70vh]">
                    <object
                      data={TRIUND_PDF_URL}
                      type="application/pdf"
                      className="w-full h-[75vh] rounded-2xl border border-[#C7A66A]/35 bg-white"
                      aria-label={TRIUND_PDF_TITLE}
                    >
                      <div className="p-8 text-center text-[#693D50] space-y-4">
                        <p>Tap below to view the full original PDF document.</p>
                        <a
                          href={TRIUND_PDF_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#693D50] text-[#FFF8ED] font-medium text-sm"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>Open Original PDF</span>
                        </a>
                      </div>
                    </object>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
