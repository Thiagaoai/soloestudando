"use client";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";

import { FS_LEVELS } from "@/lib/early";
const KEY = "br-fs";

export function FontSizeControl() {
  const t = useT();
  const [lvl, setLvl] = useState(1);
  useEffect(() => {
    try {
      const v = +(localStorage.getItem(KEY) ?? 1);
      if (FS_LEVELS[v]) setLvl(v);
    } catch {}
  }, []);
  const set = (v: number) => {
    const n = Math.max(0, Math.min(FS_LEVELS.length - 1, v));
    setLvl(n);
    document.documentElement.style.setProperty("--fs", String(FS_LEVELS[n]));
    try {
      localStorage.setItem(KEY, String(n));
    } catch {}
  };
  return (
    <span className="inline-flex items-center overflow-hidden rounded border border-line" role="group" aria-label={t("fontSize")}>
      <button onClick={() => set(lvl - 1)} disabled={lvl === 0} className="px-2 py-1 text-xs hover:bg-accent-soft disabled:opacity-40" aria-label={t("fontSmaller")}>
        A−
      </button>
      <span className="px-1 text-[10px] text-muted" aria-live="polite">
        {lvl + 1}/{FS_LEVELS.length}
      </span>
      <button onClick={() => set(lvl + 1)} disabled={lvl === FS_LEVELS.length - 1} className="px-2 py-1 text-sm hover:bg-accent-soft disabled:opacity-40" aria-label={t("fontLarger")}>
        A+
      </button>
    </span>
  );
}
