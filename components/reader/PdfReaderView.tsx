"use client";

import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";
import { memo, useCallback, useEffect, useRef, useState, type MutableRefObject } from "react";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.15;
const RENDER_ZOOM_DEBOUNCE_MS = 280;

function PdfReaderView({ file }: { file: string | { data: Uint8Array } }) {
  const fileRef = useRef(file) as MutableRefObject<string | { data: Uint8Array }>;
  if (fileRef.current !== file) {
    fileRef.current = file;
  }
  const stableFile = fileRef.current;
  const scrollRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(1);
  const pinchRef = useRef({ dist: 0, zoom: 1, pinching: false });
  const dragRef = useRef({ active: false, x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });
  const [numPages, setNumPages] = useState(0);
  const [pageWidth, setPageWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [renderZoom, setRenderZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  zoomRef.current = zoom;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const update = () => setPageWidth(Math.max(el.clientWidth - 24, 280));
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (pinchRef.current.pinching) return;
    const t = setTimeout(() => setRenderZoom(zoom), RENDER_ZOOM_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [zoom]);

  const displayWidth = Math.round(pageWidth * renderZoom);
  const canPan = zoom > 1.02;

  const flushRenderZoom = useCallback(() => {
    pinchRef.current.pinching = false;
    setRenderZoom(zoomRef.current);
  }, []);

  const zoomBy = useCallback((delta: number) => {
    setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round((z + delta) * 100) / 100)));
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    function touchDistance(touches: TouchList) {
      if (touches.length < 2) return 0;
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.hypot(dx, dy);
    }

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        dragRef.current.active = false;
        pinchRef.current = {
          dist: touchDistance(e.touches),
          zoom: zoomRef.current,
          pinching: true,
        };
      } else if (e.touches.length === 1 && zoomRef.current > 1.02) {
        dragRef.current = {
          active: true,
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          scrollLeft: el!.scrollLeft,
          scrollTop: el!.scrollTop,
        };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const { dist, zoom: startZoom } = pinchRef.current;
        if (dist <= 0) return;
        const ratio = touchDistance(e.touches) / dist;
        const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, startZoom * ratio));
        setZoom(Math.round(next * 100) / 100);
        return;
      }

      if (e.touches.length === 1 && dragRef.current.active) {
        e.preventDefault();
        const dx = e.touches[0].clientX - dragRef.current.x;
        const dy = e.touches[0].clientY - dragRef.current.y;
        el!.scrollLeft = dragRef.current.scrollLeft - dx;
        el!.scrollTop = dragRef.current.scrollTop - dy;
      }
    };

    const onTouchEnd = () => {
      dragRef.current.active = false;
      if (pinchRef.current.dist > 0) {
        pinchRef.current.dist = 0;
        flushRenderZoom();
      }
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [flushRenderZoom]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onMouseDown = (e: MouseEvent) => {
      if (!canPan || e.button !== 0) return;
      dragRef.current = {
        active: true,
        x: e.clientX,
        y: e.clientY,
        scrollLeft: el.scrollLeft,
        scrollTop: el.scrollTop,
      };
      el.style.cursor = "grabbing";
      e.preventDefault();
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      el.scrollLeft = dragRef.current.scrollLeft - dx;
      el.scrollTop = dragRef.current.scrollTop - dy;
    };

    const onMouseUp = () => {
      dragRef.current.active = false;
      el.style.cursor = canPan ? "grab" : "";
    };

    el.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    el.style.cursor = canPan ? "grab" : "";

    return () => {
      el.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      el.style.cursor = "";
    };
  }, [canPan]);

  return (
    <div className="flex flex-col h-full min-h-0 bg-zinc-200">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-card border-b border-border shrink-0">
        <span className="text-sm text-muted tabular-nums">
          {numPages > 0 ? `${numPages} page${numPages > 1 ? "s" : ""}` : "—"}
        </span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" type="button" onClick={() => zoomBy(-ZOOM_STEP)}>
            −
          </Button>
          <button
            type="button"
            className="text-sm tabular-nums min-w-[3rem] text-muted"
            onClick={() => {
              setZoom(1);
              setRenderZoom(1);
            }}
            title="Réinitialiser le zoom"
          >
            {Math.round(zoom * 100)}%
          </button>
          <Button variant="ghost" size="sm" type="button" onClick={() => zoomBy(ZOOM_STEP)}>
            +
          </Button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className={cn(
          "flex-1 min-h-0 overflow-auto overscroll-contain",
          canPan && "cursor-grab select-none",
        )}
        style={{
          WebkitOverflowScrolling: "touch",
          touchAction: canPan ? "none" : "pan-x pan-y",
        }}
      >
        {error ? (
          <p className="text-sm text-red-600 text-center py-8 px-4">{error}</p>
        ) : (
          <div className="inline-block min-w-full py-4 px-2">
            <div className="w-max mx-auto">
              <Document
                file={stableFile}
                loading={
                  <div className="flex justify-center py-16">
                    <Spinner className="size-10" />
                  </div>
                }
                onLoadSuccess={({ numPages: n }) => {
                  setNumPages(n);
                  setLoading(false);
                  setError("");
                }}
                onLoadError={(e) => {
                  setError(e.message || "Impossible d'ouvrir le PDF");
                  setLoading(false);
                }}
                className="flex flex-col items-center gap-4"
              >
                {pageWidth > 0 &&
                  Array.from({ length: numPages }, (_, i) => (
                    <Page
                      key={`page-${i + 1}`}
                      pageNumber={i + 1}
                      width={displayWidth}
                      className="shadow-lg !bg-white"
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      loading={
                        <div className="h-40 flex items-center justify-center">
                          <Spinner className="size-6" />
                        </div>
                      }
                    />
                  ))}
              </Document>
            </div>
          </div>
        )}
        {loading && !error && numPages === 0 && (
          <div className="flex justify-center py-16">
            <Spinner className="size-10" />
          </div>
        )}
      </div>

      <p className="text-[10px] text-center text-muted py-1 shrink-0 bg-card border-t border-border px-2">
        {canPan
          ? "Glissez pour vous déplacer · Pincez pour zoomer · Défilez entre les pages"
          : "Défilez · Pincez ou +/− pour zoomer"}
      </p>
    </div>
  );
}

export default memo(PdfReaderView);
