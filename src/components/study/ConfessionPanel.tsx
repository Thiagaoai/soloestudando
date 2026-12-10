"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BOOK_BY_ID } from "@/lib/books";
import { getConfDoc, getConfDocs, getConfIdx, type ConfDoc, type ConfDocMeta } from "@/lib/data";

export function ConfessionPanel({ bookId, chapter, vStart, vEnd }: { bookId: string; chapter: number; vStart: number; vEnd: number }) {
  const book = BOOK_BY_ID[bookId];
  const [idx, setIdx] = useState<Record<string, [string, string][]> | null>(null);
  const [docs, setDocs] = useState<ConfDocMeta[]>([]);
  const [full, setFull] = useState<Record<string, ConfDoc>>({});

  useEffect(() => {
    getConfIdx(bookId).then(setIdx);
    getConfDocs().then(setDocs);
  }, [bookId]);

  // citações agrupadas por documento -> seções, com os versículos citados
  const hits = useMemo(() => {
    const m = new Map<string, Map<string, number[]>>();
    if (!idx) return m;
    for (let v = vStart; v <= vEnd; v++) {
      for (const [doc, sec] of idx[`${chapter}:${v}`] || []) {
        if (!m.has(doc)) m.set(doc, new Map());
        const s = m.get(doc)!;
        if (!s.has(sec)) s.set(sec, []);
        s.get(sec)!.push(v);
      }
    }
    for (const [doc, sec] of idx[`${chapter}:0`] || []) {
      if (!m.has(doc)) m.set(doc, new Map());
      if (!m.get(doc)!.has(sec)) m.get(doc)!.set(sec, [0]);
    }
    return m;
  }, [idx, chapter, vStart, vEnd]);

  useEffect(() => {
    for (const doc of hits.keys()) if (!full[doc]) getConfDoc(doc).then((d) => setFull((f) => ({ ...f, [doc]: d })));
  }, [hits, full]);

  if (!idx) return <p className="text-sm text-muted">Carregando…</p>;
  const order = docs.map((d) => d.id).filter((id) => hits.has(id));
  if (!order.length)
    return (
      <p className="text-sm text-muted">
        Nenhuma confissão ou catecismo do acervo cita {book.pt} {chapter}:{vStart}
        {vEnd !== vStart ? `-${vEnd}` : ""} como texto-prova. Tente focar outro versículo ou o capítulo inteiro.
      </p>
    );
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        Documentos confessionais que citam este trecho como texto-prova (texto original em inglês, domínio público).
      </p>
      {order.map((id) => {
        const meta = docs.find((d) => d.id === id)!;
        const secs = [...hits.get(id)!.entries()];
        const d = full[id];
        return (
          <section key={id}>
            <h3 className="mb-1 font-serif font-semibold">
              <Link href={`/confissoes/${id}`} className="hover:text-accent">
                {meta.title}
              </Link>{" "}
              <span className="text-xs font-normal text-muted">({meta.year})</span>
            </h3>
            <ul className="space-y-2">
              {secs.map(([k, vs]) => {
                const s = d?.sections.find((x) => x.k === k);
                return (
                  <li key={k} className="rounded-lg border border-line p-2 text-sm">
                    <div className="mb-1 flex flex-wrap items-baseline gap-2 text-xs">
                      <Link href={`/confissoes/${id}#s-${encodeURIComponent(k)}`} className="font-semibold text-accent hover:underline">
                        {meta.abbr} {s?.label || k}
                      </Link>
                      {s?.title && <span className="text-muted">{s.title}</span>}
                      <span className="ml-auto text-muted">cita v. {[...new Set(vs)].filter(Boolean).join(", ") || "capítulo"}</span>
                    </div>
                    {s ? (
                      s.q ? (
                        <div className="font-reading !text-[0.95rem]">
                          <p className="font-semibold">{s.q}</p>
                          <p>{stripProofMarks(s.a || "")}</p>
                        </div>
                      ) : (
                        <p className="font-reading !text-[0.95rem]">{clip(stripProofMarks(s.text || ""), 900)}</p>
                      )
                    ) : (
                      <p className="text-muted">…</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export const stripProofMarks = (s: string) => s.replace(/\[\d+\]/g, "");
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "…" : s);
