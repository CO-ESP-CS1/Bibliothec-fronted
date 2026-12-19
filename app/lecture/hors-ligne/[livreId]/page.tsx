"use client";

import { LectureHorsLigne } from "@/components/reader/LectureHorsLigne";
import { useParams } from "next/navigation";
import { Suspense } from "react";

/** Ancienne adresse, conservée pour les liens déjà enregistrés. */
export default function LectureHorsLigneLivrePage() {
  const { livreId } = useParams<{ livreId: string }>();
  return (
    <Suspense>
      <LectureHorsLigne livreId={livreId} />
    </Suspense>
  );
}
