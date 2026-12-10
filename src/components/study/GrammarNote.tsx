"use client";
// Tocar num termo da morfologia abre a gramática: Gesenius-Kautzsch (hebraico, texto do §) ou Robertson (grego, página).
import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/data";

type G = {
  gkc: { terms: Record<string, number[]>; sections: Record<string, { t: string; x: string; u: string }>; source: string };
  rob: { terms: Record<string, [number, string]>; url: string; source: string };
};
let cache: Promise<G> | null = null;
const load = () => (cache ??= fetchJson<G>("/data/grammar.json"));

/** devolve true se o termo tem nota gramatical (para sublinhar) */
export function useGrammarTerms(lang: "he" | "gr") {
  const [terms, setTerms] = useState<Set<string>>(new Set());
  useEffect(() => {
    load()
      .then((g) => setTerms(new Set(Object.keys(lang === "he" ? g.gkc.terms : g.rob.terms))))
      .catch(() => {});
  }, [lang]);
  return terms;
}

export function GrammarNote({ term, lang, onClose }: { term: string; lang: "he" | "gr"; onClose: () => void }) {
  const [g, setG] = useState<G | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    load().then(setG).catch(() => {});
  }, []);
  if (!g) return null;
  if (lang === "gr") {
    const r = g.rob.terms[term];
    if (!r) return null;
    return (
      <div className="mt-2 rounded border border-accent/40 bg-accent-soft/30 p-2 text-sm">
        <div className="flex justify-between">
          <b className="text-xs">Robertson, Grammar (1914) — {r[1]}</b>
          <button onClick={onClose} className="text-muted">×</button>
        </div>
        <a href={`${g.rob.url}${r[0]}/mode/1up`} target="_blank" rel="noreferrer" className="text-accent underline">
          p. {r[0]} — abrir a página no Internet Archive ↗
        </a>
        <p className="mt-1 text-[10px] text-muted">{g.rob.source}</p>
      </div>
    );
  }
  const ns = g.gkc.terms[term] || [];
  return (
    <div className="mt-2 rounded border border-accent/40 bg-accent-soft/30 p-2 text-sm">
      <div className="flex justify-between">
        <b className="text-xs">Gesenius–Kautzsch: {term}</b>
        <button onClick={onClose} className="text-muted">×</button>
      </div>
      {ns.map((n) => {
        const s = g.gkc.sections[n];
        if (!s) return null;
        return (
          <div key={n} className="mt-1">
            <button onClick={() => setOpen(open === n ? null : n)} className="text-left text-accent hover:underline">
              § {s.t}
            </button>
            {open === n && (
              <div className="mt-1 max-h-80 overflow-y-auto whitespace-pre-line text-xs leading-relaxed">
                {s.x}
                <a href={s.u} target="_blank" rel="noreferrer" className="mt-1 block text-accent underline">
                  Wikisource ↗
                </a>
              </div>
            )}
          </div>
        );
      })}
      <p className="mt-1 text-[10px] text-muted">{g.gkc.source}</p>
    </div>
  );
}
