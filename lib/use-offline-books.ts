"use client";

import { listOfflineBooks } from "@/lib/offline-store";
import { useCallback, useEffect, useState } from "react";

export function useOfflineBookIds(userId: string | undefined) {
  const [offlineIds, setOfflineIds] = useState<Set<string>>(new Set());

  const refresh = useCallback(async () => {
    if (!userId) {
      setOfflineIds(new Set());
      return;
    }
    const books = await listOfflineBooks(userId);
    setOfflineIds(new Set(books.map((b) => b.livreId)));
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { offlineIds, refreshOffline: refresh };
}
