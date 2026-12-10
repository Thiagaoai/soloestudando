"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BOOK_BY_ID, parseStepRef, passageHref } from "@/lib/books";

/** Lista de referências agrupadas por livro, com gráfico de frequência. */
export function RefList({ refs }: { refs: string[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const grouped = useMemo(() => {
    const g = new Map<string, string[]>();
    for (const r of refs) {
      const b = r.split(".")[0];
      if (!BOOK_BY_ID[b]) continue;
      if (!g.has(b)) g.set(b, []);
      g.get(b)!.push(r);
    }
    return [...g.entries()].sort((a, b) => BOOK_BY_ID[a[0]].n - BOOK_BY_ID[b[0]].n);
  }, [refs]);
  if (!refs.length) return <p className="text-sm text-muted">Sem referências.</p>;
  const max = Math.max(...grouped.map(([, r]) => r.length));
  return (
    <ul className="space-y-0.5">
      {grouped.map(([b, rs]) => (
        <li key={b}>
          <button onClick={() => setOpen(open === b ? null : b)} className="flex w-full items-center gap-2 rounded px-1 text-left text-sm hover:bg-accent-soft/60">
            <span className="w-28 shrink-0 truncate">{BOOK_BY_ID[b].pt}</span>
            <span className="h-2.5 rounded bg-accent/70" style={{ width: `${Math.max(2, (rs.length / max) * 60)}%` }} />
            <span className="text-xs text-muted">{rs.length}</span>
          </button>
          {open === b && (
            <div className="mb-1 ml-2 flex flex-wrap gap-1 border-l border-line pl-2">
              {rs.map((r) => {
                const p = parseStepRef(r)!;
                return (
                  <Link key={r} href={passageHref(p)} className="rounded bg-accent-soft px-1.5 py-0.5 text-xs text-accent hover:underline">
                    {p.chapter}:{p.vStart}
                  </Link>
                );
              })}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
