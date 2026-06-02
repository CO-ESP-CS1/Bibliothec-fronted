"use client";

import { notificationsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export function NotificationBell() {
  const { token } = useAuth();
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!token) {
      setCount(0);
      return;
    }
    try {
      const { count: n } = await notificationsApi.nonLuesCount(token);
      setCount(n);
    } catch {
      setCount(0);
    }
  }, [token]);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 30_000);
    return () => clearInterval(id);
  }, [refresh]);

  useEffect(() => {
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  if (!token) return null;

  const hasUnread = count > 0;

  return (
    <Link
      href="/notifications"
      className="relative inline-flex p-2 rounded-lg hover:bg-background text-muted hover:text-foreground transition-colors"
      aria-label={
        hasUnread
          ? `Notifications, ${count} non lue${count > 1 ? "s" : ""}`
          : "Notifications"
      }
    >
      <svg
        className="size-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14.857 17.082a23.848 23.848 0 005.454-1.031A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.031m-5.714 1.4a3.75 3.75 0 117.428 0m-4.5 0a3.75 3.75 0 107.428 0"
        />
      </svg>
      {hasUnread && (
        <span
          className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-red-500 ring-2 ring-card"
          aria-hidden
        />
      )}
    </Link>
  );
}
