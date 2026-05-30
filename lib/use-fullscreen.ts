"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function supportsNativeFullscreen(): boolean {
  if (typeof document === "undefined") return false;
  if (isIOS()) return false;
  return (
    typeof document.documentElement.requestFullscreen === "function" ||
    typeof (document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void })
      .webkitRequestFullscreen === "function"
  );
}

export function useFullscreen(containerRef: RefObject<HTMLElement | null>) {
  const [nativeFs, setNativeFs] = useState(false);
  const [visualFs, setVisualFs] = useState(false);

  const isFullscreen = nativeFs || visualFs;

  useEffect(() => {
    const sync = () => {
      const el = containerRef.current;
      setNativeFs(
        !!document.fullscreenElement &&
          (document.fullscreenElement === el ||
            el?.contains(document.fullscreenElement) === true),
      );
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, [containerRef]);

  useEffect(() => {
    if (visualFs) {
      document.body.style.overflow = "hidden";
    } else if (!nativeFs) {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [visualFs, nativeFs]);

  const toggleFullscreen = useCallback(async () => {
    if (!supportsNativeFullscreen()) {
      setVisualFs((v) => !v);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else {
        const wk = el as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
        await wk.webkitRequestFullscreen?.();
      }
    } catch {
      setVisualFs((v) => !v);
    }
  }, [containerRef]);

  const exitFullscreen = useCallback(async () => {
    setVisualFs(false);
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        /* ignore */
      }
    }
  }, []);

  return { isFullscreen, toggleFullscreen, exitFullscreen, isVisualFullscreen: visualFs };
}
