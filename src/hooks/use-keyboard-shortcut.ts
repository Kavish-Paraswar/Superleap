// ============================================================
// Keyboard Shortcut Hook
// ============================================================

"use client";

import { useEffect, useCallback } from "react";

type KeyCombo = {
  key: string;
  meta?: boolean;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
};

export function useKeyboardShortcut(
  combo: KeyCombo,
  callback: () => void,
  enabled: boolean = true
) {
  const handler = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      const metaMatch = combo.meta
        ? event.metaKey || event.ctrlKey
        : true;
      const ctrlMatch = combo.ctrl ? event.ctrlKey : true;
      const shiftMatch = combo.shift ? event.shiftKey : !event.shiftKey;
      const altMatch = combo.alt ? event.altKey : !event.altKey;
      const keyMatch =
        event.key.toLowerCase() === combo.key.toLowerCase();

      if (metaMatch && ctrlMatch && shiftMatch && altMatch && keyMatch) {
        event.preventDefault();
        callback();
      }
    },
    [combo, callback, enabled]
  );

  useEffect(() => {
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [handler]);
}
