"use client";

import { useEffect } from "react";

/** Désinstalle les SW laissés par `npm start` pour éviter les 404 en dev. */
export function DevServiceWorkerCleanup() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    if (!("serviceWorker" in navigator)) return;

    void navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => {
        void registration.unregister();
      });
    });

    if ("caches" in window) {
      void caches.keys().then((keys) => {
        keys.forEach((key) => {
          if (key.includes("serwist") || key.includes("workbox") || key.startsWith("pages")) {
            void caches.delete(key);
          }
        });
      });
    }
  }, []);

  return null;
}
