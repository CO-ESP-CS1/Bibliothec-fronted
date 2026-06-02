"use client";

import { Spinner } from "@/components/ui/Spinner";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

type PreuvePdfDocumentProps = {
  data: Uint8Array;
};

export default function PreuvePdfDocument({ data }: PreuvePdfDocumentProps) {
  const file = useMemo(() => ({ data }), [data]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageWidth, setPageWidth] = useState(0);
  const [docError, setDocError] = useState("");

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const w = el.clientWidth;
    if (w > 0) {
      setPageWidth(Math.max(w - 16, 280));
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full min-h-0 overflow-y-auto overscroll-contain bg-zinc-100 rounded-lg"
    >
      {docError ? (
        <p className="text-sm text-red-600 text-center py-8 px-4">{docError}</p>
      ) : (
        <Document
          file={file}
          loading={
            <div className="flex justify-center py-16">
              <Spinner className="size-10" />
            </div>
          }
          onLoadSuccess={({ numPages: n }) => {
            setNumPages(n);
            setDocError("");
          }}
          onLoadError={(e) =>
            setDocError(e.message || "Impossible d'afficher le PDF")
          }
          className="flex flex-col items-center gap-3 py-3 px-2"
        >
          {pageWidth > 0 &&
            Array.from({ length: numPages }, (_, i) => (
              <Page
                key={`preuve-page-${i + 1}`}
                pageNumber={i + 1}
                width={pageWidth}
                className="shadow-md !bg-white"
                renderTextLayer={false}
                renderAnnotationLayer={false}
                loading={
                  <div className="h-32 flex items-center justify-center">
                    <Spinner className="size-6" />
                  </div>
                }
              />
            ))}
        </Document>
      )}
    </div>
  );
}
