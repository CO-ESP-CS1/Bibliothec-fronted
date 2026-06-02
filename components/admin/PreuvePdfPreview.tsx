"use client";

import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { fetchPdfBuffer } from "@/lib/fetch-pdf";
import { preuveViewUrl } from "@/lib/preuve-url";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const PreuvePdfDocument = dynamic(() => import("./PreuvePdfDocument"), {
  ssr: false,
  loading: () => (
    <div className="flex justify-center py-16">
      <Spinner className="size-10" />
    </div>
  ),
});

type PreuvePdfPreviewProps = {
  url: string;
};

export function PreuvePdfPreview({ url }: PreuvePdfPreviewProps) {
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setPdfData(null);

    fetchPdfBuffer(preuveViewUrl(url))
      .then((buf) => {
        if (!cancelled) setPdfData(new Uint8Array(buf));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Impossible de charger le PDF",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="size-10" />
      </div>
    );
  }

  if (error || !pdfData) {
    return <Alert variant="error">{error || "PDF introuvable"}</Alert>;
  }

  return <PreuvePdfDocument data={pdfData} />;
}
