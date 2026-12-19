"use client";

import { LectureHorsLigne } from "@/components/reader/LectureHorsLigne";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function Contenu() {
  const livreId = useSearchParams().get("livreId") ?? "";
  return <LectureHorsLigne livreId={livreId} />;
}

/** Adresse fixe (?livreId=…) : la page peut ainsi être mise en cache pour le hors-ligne. */
export default function LectureHorsLignePage() {
  return (
    <Suspense>
      <Contenu />
    </Suspense>
  );
}
