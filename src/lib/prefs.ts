"use client";
import { useCallback, useSyncExternalStore } from "react";

export type Prefs = {
  mode: "leitura" | "paralelo" | "interlinear";
  readVersion: "blivre" | "bpm" | "kjv" | "bsb" | "rv" | "esv";
  showBlivre: boolean;
  showBpm: boolean;
  showKjv: boolean;
  showOrig: boolean;
  showLxx: boolean;
  edition: "na" | "tr";
  cantillation: boolean;
};

const DEFAULTS: Prefs = {
  mode: "leitura",
  readVersion: "blivre",
  showBlivre: true,
  showBpm: false,
  showKjv: true,
  showOrig: true,
  showLxx: false,
  edition: "na",
  cantillation: true,
};

const KEY = "br-prefs-2";
let current: Prefs = DEFAULTS;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const s = localStorage.getItem(KEY);
    if (s) current = { ...DEFAULTS, ...JSON.parse(s) };
  } catch {}
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function usePrefs(): [Prefs, (p: Partial<Prefs>) => void] {
  const prefs = useSyncExternalStore(
    subscribe,
    () => {
      load();
      return current;
    },
    () => DEFAULTS,
  );
  const set = useCallback((p: Partial<Prefs>) => {
    current = { ...current, ...p };
    try {
      localStorage.setItem(KEY, JSON.stringify(current));
    } catch {}
    listeners.forEach((l) => l());
  }, []);
  return [prefs, set];
}
