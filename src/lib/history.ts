"use client";
// Histórico de leitura (últimas 60 passagens), só neste aparelho.
import { useSyncExternalStore } from "react";

export type HistItem = { book: string; chapter: number; v?: number; t: string };
const KEY = "br-history";
let cache: HistItem[] | null = null;
const ls = new Set<() => void>();
const EMPTY: HistItem[] = [];

function read(): HistItem[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    cache = [];
  }
  return cache!;
}
export function addHistory(book: string, chapter: number, v?: number) {
  const cur = read().filter((h) => !(h.book === book && h.chapter === chapter));
  cache = [{ book, chapter, v, t: new Date().toISOString() }, ...cur].slice(0, 60);
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {}
  ls.forEach((l) => l());
}
export function clearHistory() {
  cache = [];
  try {
    localStorage.removeItem(KEY);
  } catch {}
  ls.forEach((l) => l());
}
export function useHistory(): HistItem[] {
  return useSyncExternalStore((cb) => (ls.add(cb), () => ls.delete(cb)), read, () => EMPTY);
}
