"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getConfDoc, getConfDocs, type ConfDoc } from "@/lib/data";
import { norm } from "@/lib/books";

/** Busca em todos os documentos confessionais (carregados sob demanda). */
export function ConfSearch() {
  const [q, setQ] = useState("");
  const [docs, setDocs] = useState<ConfDoc[] | null>(null);
  useEffect(() => {
    if (q.length < 3 || docs) return;
    getConfDocs().then((m) => Promise.all(m.map((d) => getConfDoc(d.id)))).then(setDocs);
  }, [q, docs]);
  const hits = useMemo(() => {
    if (!docs || q.length < 3) return [];
    const k = norm(q);
    const out: { d: ConfDoc; k: string; label: string; text: string }[] = [];
    for (const d of docs)
      for (const s of d.sections) {
        const text = [s.title, s.q, s.a, s.text].filter(Boolean).join(" — ").replace(/\[\d+\]/g, "");
        if (norm(text).includes(k)) out.push({ d, k: s.k, label: `${d.abbr} ${s.label}`, text });
      }
    return out;
  }, [docs, q]);
  const snippet = (t: string) => {
    const i = t.toLowerCase().indexOf(q.toLowerCase());
    return i < 0 ? t.slice(0, 220) : (i > 80 ? "…" : "") + t.slice(Math.max(0, i - 80), i + 160) + "…";
  };
  return (
    <div className="mt-4">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar em todas as confissões e catecismos (em inglês: justification, covenant, elect…)"
        className="w-full rounded-lg border border-line bg-panel px-3 py-2"
      />
      {q.length >= 3 && (
        <div className="mt-2 text-sm">
          {!docs ? (
            <p className="text-muted">Carregando documentos…</p>
          ) : (
            <>
              <p className="text-xs text-muted">{hits.length} resultado(s)</p>
              <ul className="mt-1 max-h-[60vh] space-y-1.5 overflow-y-auto">
                {hits.slice(0, 200).map((h) => (
                  <li key={h.d.id + h.k} className="rounded border border-line bg-panel p-2">
                    <Link href={`/confissoes/${h.d.id}#s-${encodeURIComponent(h.k)}`} className="text-xs font-semibold text-accent hover:underline">
                      {h.d.title} — {h.label}
                    </Link>
                    <p className="font-reading !text-[0.92rem]">{snippet(h.text)}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
