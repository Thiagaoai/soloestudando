"use client";
// Liddell-Scott-Jones (Perseus Digital Library, CC BY-SA 4.0), ligado pelo lema grego.
import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/data";

type E = { h: string; t: string };
const bucket = (s: string) => `${s[0]}${String(Math.floor(parseInt(s.slice(1, 5), 10) / 100)).padStart(2, "0")}`;

export function LsjEntry({ strong }: { strong: string }) {
  const key = strong.slice(0, 5);
  const [data, setData] = useState<E[] | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (key[0] !== "G") return;
    let alive = true;
    setData(null);
    setOpen(false);
    fetchJson<Record<string, E[]>>(`/data/lsj/${bucket(key)}.json`)
      .then((d) => alive && setData(d[key] || null))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key]);
  if (!data?.length) return null;
  const full = data.map((e) => e.t).join("<hr/>");
  const short = full.length > 1400 && !open;
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Liddell–Scott–Jones (LSJ, 1940) — em inglês</h3>
      <div
        className="lsj text-sm leading-relaxed [&_.lsj-bibl]:text-xs [&_.lsj-bibl]:text-muted [&_.lsj-n]:font-semibold [&_.lsj-n]:text-accent"
        dangerouslySetInnerHTML={{ __html: short ? full.slice(0, 1400).replace(/<[^>]*$/, "") + "…" : full }}
      />
      {full.length > 1400 && (
        <button onClick={() => setOpen(!open)} className="mt-1 text-xs text-accent hover:underline">
          {open ? "−" : "+"} LSJ
        </button>
      )}
      <p className="mt-1 text-[10px] text-muted">
        H. G. Liddell, R. Scott, H. S. Jones, A Greek-English Lexicon (1940), Perseus Digital Library (www.perseus.tufts.edu), github.com/PerseusDL/lexica — CC BY-SA 4.0.
      </p>
    </section>
  );
}
