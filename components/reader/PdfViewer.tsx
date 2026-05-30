"use client";

import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";
import { useRef } from "react";

const PdfReaderView = dynamic(() => import("./PdfReaderView"), {
  ssr: false,
  loading: () => (
    <div className="flex justify-center py-24">
      <Spinner className="size-10" />
    </div>
  ),
});

type PdfViewerProps = {
  fullscreen?: boolean;
} & (
  | { streamUrl: string; data?: never }
  | { data: ArrayBuffer; streamUrl?: never }
);

export type PdfDocumentFile = string | { data: Uint8Array };

export function PdfViewer(props: PdfViewerProps) {
  const { fullscreen = false } = props;
  const streamUrl = "streamUrl" in props ? props.streamUrl : undefined;
  const dataBuffer = "data" in props ? props.data : undefined;

  const fileCacheRef = useRef<{
    source: ArrayBuffer | string | null;
    file: PdfDocumentFile | null;
  }>({ source: null, file: null });

  if (streamUrl) {
    if (fileCacheRef.current.source !== streamUrl) {
      fileCacheRef.current.source = streamUrl;
      fileCacheRef.current.file = streamUrl;
    }
  } else if (dataBuffer) {
    if (fileCacheRef.current.source !== dataBuffer) {
      fileCacheRef.current.source = dataBuffer;
      const bytes = new Uint8Array(dataBuffer.slice(0));
      fileCacheRef.current.file = { data: bytes };
    }
  } else {
    fileCacheRef.current.source = null;
    fileCacheRef.current.file = null;
  }

  const file = fileCacheRef.current.file;

  if (!file) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-10" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "h-full min-h-0 w-full overflow-hidden border border-border",
        fullscreen ? "rounded-lg" : "rounded-xl min-h-[65vh]",
      )}
    >
      <PdfReaderView file={file} />
    </div>
  );
}
