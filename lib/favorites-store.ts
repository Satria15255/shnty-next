"use client";

import { useSyncExternalStore } from "react";

// Daftar id favorit milik user, diisi oleh Navbar dari data server
let ids: string[] = [];
const listeners = new Set<() => void>();
const empty: string[] = [];

export function setFavoriteIds(next: string[]) {
  ids = next;
  listeners.forEach((l) => l());
}

export function useFavoriteIds() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => ids,
    () => empty,
  );
}
