"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BOOKS, BOOK_BY_ID, parseStepRef, passageHref } from "@/lib/books";
import { getLex, getOcc, getText, type LexEntry } from "@/lib/data";
import { parseGreekMorph, parseHebrewMorph } from "@/lib/morph";
import { lexHtml } from "@/lib/html";
import type { Word } from "@/lib/words";

export function WordPanel({ word, refLabel }: { word: Word; refLabel: string }) {
  const [strong, setStrong] = useState(word.strong);
  useEffect(() => setStrong(word.strong), [word]);
  const morph = useMemo(() => (word.lang === "he" ? parseHebrewMorph(word.morph) : parseGreekMorph(word.morph)), [word]);

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs text-muted">{refLabel} · palavra {word.index + 1}</div>
        <div className={word.lang === "he" ? "hebrew text-right !text-3xl" : "greek !text-3xl"}>{word.text}</div>
        <div className="text-sm">
          <span className="italic">{word.translit}</span> — <span className="font-medium">“{word.gloss.replace(/[<>]/g, "")}”</span>
          <span className="text-muted text-xs"> (glosa contextual, inglês)</span>
        </div>
        {word.es && (
          <div className="text-sm text-muted">
            Espanhol: <span className="text-ink">{word.es}</span>
          </div>
        )}
      </div>

      {word.lang === "he" && word.segs.length > 1 && (
        <div>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Partes da palavra</h3>
          <ul className="space-y-1 text-sm">
            {word.segs.map((s, i) => {
              const m = parseHebrewMorph(s.morph);
              return (
                <li key={i} className="flex flex-wrap items-baseline gap-2">
                  <button
                    onClick={() => s.strong && setStrong(s.strong)}
                    className={`rounded px-1.5 py-0.5 text-xs ${s.strong === strong ? "bg-accent text-bg" : "bg-accent-soft text-accent"}`}
                  >
                    {s.strong || "—"}
                  </button>
                  <span>“{s.gloss}”</span>
                  <span className="text-muted text-xs">{m.summary.replace(/^.*?:\s*/, "")}</span>
                  {s.root && <span className="text-[10px] uppercase text-gold">raiz</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Morfologia</h3>
        <div className="text-xs text-muted mb-1 font-mono">{word.morph}</div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
          {morph.parts.map((p, i) => (
            <div key={i} className="contents">
              <dt className="text-muted">{p.label}</dt>
              <dd>{p.value}</dd>
            </div>
          ))}
        </dl>
        {word.lang === "he" && word.segs.length > 1 && (
          <p className="mt-1 text-xs text-muted">{morph.summary}</p>
        )}
      </div>

      {(word.variant || word.notes || (word.lang === "gr" && word.differs)) && (
        <div className="rounded-lg border border-gold/50 bg-hl/40 p-2 text-sm">
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gold">Variante textual</h3>
          {word.lang === "gr" && (
            <p>
              {word.inNA && word.inTR && "Presente no texto crítico e no Textus Receptus"}
              {word.inNA && !word.inTR && "Presente no texto crítico (NA28), ausente no Textus Receptus"}
              {!word.inNA && word.inTR && "Presente no Textus Receptus (Scrivener 1894), ausente no texto crítico"}
              {!word.inNA && !word.inTR && "Presente apenas em outras edições"}
              {word.editions && <span className="block text-xs text-muted">Edições: {word.editions}</span>}
            </p>
          )}
          {word.variant && <p className="mt-1 text-xs">{word.variant}</p>}
          {word.notes && <p className="mt-1 text-xs text-muted">{word.notes.replace(/<\/?i>/g, "")}</p>}
          {word.lang === "he" && word.type && word.type !== "L" && <p className="text-xs text-muted">Tipo de texto: {hebTextType(word.type)}</p>}
        </div>
      )}

      {strong && <LexiconEntry strong={strong} onStrong={setStrong} />}
    </div>
  );
}

function hebTextType(t: string) {
  if (t.startsWith("Q")) return "Qere (leitura marginal dos escribas); entre parênteses, o Ketiv (texto escrito)";
  if (t.startsWith("X")) return "texto reconstruído a partir da LXX (BHS/BHK)";
  if (t.startsWith("R")) return "texto restaurado a partir de paralelos";
  return t;
}

function LexiconEntry({ strong, onStrong }: { strong: string; onStrong: (s: string) => void }) {
  const [lex, setLex] = useState<{ key: string; entry: LexEntry } | null | undefined>(undefined);
  const [occ, setOcc] = useState<string[] | null>(null);
  useEffect(() => {
    let alive = true;
    setLex(undefined);
    setOcc(null);
    getLex(strong).then((d) => alive && setLex(d));
    getOcc(strong).then((d) => alive && setOcc(d));
    return () => {
      alive = false;
    };
  }, [strong]);

  if (lex === undefined) return <p className="text-sm text-muted">Carregando léxico…</p>;
  if (lex === null) return <p className="text-sm text-muted">Sem verbete para {strong}.</p>;
  const e = lex.entry;
  const isHeb = lex.key.startsWith("H");
  const derivLinks = (e.s?.der || "").split(/(\b[HG]\d+\b)/g);
  return (
    <div className="space-y-3 border-t border-line pt-3">
      <div>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className={isHeb ? "hebrew !text-2xl" : "greek !text-2xl"}>{e.l}</span>
          <span className="italic">{e.s?.xlit || e.t}</span>
          {e.s?.pron && <span className="text-xs text-muted">[{e.s.pron}]</span>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded bg-accent px-1.5 py-0.5 text-xs font-semibold text-bg">Strong {lex.key}</span>
          <span className="text-muted">{posLabel(e.m)}</span>
          <span className="text-muted">· {e.n.toLocaleString("pt-BR")} ocorrência{e.n === 1 ? "" : "s"}</span>
        </div>
        <p className="mt-1 text-sm">
          <span className="text-muted">Glosa:</span> <b>{e.g}</b> <span className="text-xs text-muted">(inglês, Tyndale House/STEPBible)</span>
        </p>
        {e.r && <p className="text-xs text-muted">Relação: {e.r}</p>}
      </div>

      {e.s && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Dicionário de Strong (1890/1894)</h3>
          <p className="text-sm">{e.s.def}</p>
          {e.s.kjv && (
            <p className="mt-1 text-xs text-muted">
              Traduzido na KJV como: <span className="text-ink">{e.s.kjv}</span>
            </p>
          )}
          {e.s.der && (
            <p className="mt-1 text-xs text-muted">
              Etimologia:{" "}
              {derivLinks.map((p, i) =>
                /^[HG]\d+$/.test(p) ? (
                  <StrongLink key={i} code={p} onClick={() => onStrong(p)} />
                ) : (
                  <span key={i}>{p}</span>
                ),
              )}
            </p>
          )}
        </section>
      )}

      {e.d && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
            {isHeb ? "Definição" : "Léxico de Abbott-Smith (1922)"}
          </h3>
          <div className="lex-def text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: lexHtml(e.d) }} />
        </section>
      )}

      <Occurrences refs={occ} />
    </div>
  );
}

function StrongLink({ code, onClick }: { code: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="font-mono text-accent underline" title="Abrir a raiz/etimologia">
      {code}
    </button>
  );
}

function posLabel(m: string) {
  const t = (m || "").split(":")[1] || "";
  const base = t.split("-")[0];
  const map: Record<string, string> = {
    V: "verbo", N: "substantivo", A: "adjetivo", Adv: "advérbio", Art: "artigo", Conj: "conjunção", Prep: "preposição",
    Intj: "interjeição", Part: "partícula", PerP: "pronome pessoal", DemP: "pronome demonstrativo", RelP: "pronome relativo",
    IntgP: "pronome interrogativo", Neg: "negação", Cond: "condicional",
  };
  const lang = m.startsWith("A:") ? "aramaico · " : m.startsWith("H:") ? "hebraico · " : m.startsWith("G:") ? "grego · " : m.startsWith("N:") ? "nome próprio · " : "";
  return lang + (map[base] || base);
}

function Occurrences({ refs }: { refs: string[] | null }) {
  const [openBook, setOpenBook] = useState<string | null>(null);
  const grouped = useMemo(() => {
    const g = new Map<string, string[]>();
    for (const r of refs || []) {
      const b = r.split(".")[0];
      if (!g.has(b)) g.set(b, []);
      g.get(b)!.push(r);
    }
    return [...g.entries()].sort((a, b) => BOOK_BY_ID[a[0]].n - BOOK_BY_ID[b[0]].n);
  }, [refs]);
  if (!refs) return <p className="text-sm text-muted">Carregando ocorrências…</p>;
  if (!refs.length) return null;
  const max = Math.max(...grouped.map(([, r]) => r.length));
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
        Ocorrências — {refs.length.toLocaleString("pt-BR")} versículo{refs.length === 1 ? "" : "s"} em {grouped.length} livro{grouped.length === 1 ? "" : "s"}
      </h3>
      <ul className="space-y-0.5">
        {grouped.map(([b, rs]) => (
          <li key={b}>
            <button onClick={() => setOpenBook(openBook === b ? null : b)} className="flex w-full items-center gap-2 text-left text-sm hover:bg-accent-soft/60 rounded px-1">
              <span className="w-12 shrink-0 text-xs text-muted">{BOOK_BY_ID[b].abbr}</span>
              <span className="h-2.5 rounded bg-accent/70" style={{ width: `${Math.max(4, (rs.length / max) * 100)}%`, maxWidth: "70%" }} />
              <span className="text-xs">{rs.length}</span>
            </button>
            {openBook === b && <OccList refs={rs} />}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[11px] text-muted">Toque num livro para ver os versículos.</p>
      <span className="hidden">{BOOKS.length}</span>
    </section>
  );
}

function OccList({ refs }: { refs: string[] }) {
  const [texts, setTexts] = useState<string[][] | null>(null);
  const bookId = refs[0].split(".")[0];
  useEffect(() => {
    getText("blivre", bookId).then(setTexts).catch(() => setTexts([]));
  }, [bookId]);
  return (
    <ul className="my-1 ml-2 space-y-1 border-l border-line pl-2">
      {refs.slice(0, 200).map((r) => {
        const p = parseStepRef(r)!;
        const t = texts?.[p.chapter - 1]?.[(p.vStart || 1) - 1];
        return (
          <li key={r} className="text-xs">
            <Link href={passageHref(p)} className="font-semibold text-accent hover:underline">
              {p.chapter}:{p.vStart}
            </Link>{" "}
            <span className="font-reading !text-xs">{t ? (t.length > 140 ? t.slice(0, 140) + "…" : t) : ""}</span>
          </li>
        );
      })}
      {refs.length > 200 && <li className="text-xs text-muted">… e mais {refs.length - 200}</li>}
    </ul>
  );
}
