"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BOOK_BY_ID, findBook, passageHref } from "@/lib/books";
import { getLibIdx, getLibSection, getLibToc, getLibWorks, type LibWork } from "@/lib/data";
import { romanToInt } from "@/lib/html";
import { modernFor } from "@/data/modern-authors";

export function LibraryPanel({ bookId, chapter, vStart, vEnd }: { bookId: string; chapter: number; vStart: number; vEnd: number }) {
  const book = BOOK_BY_ID[bookId];
  const [works, setWorks] = useState<LibWork[] | null>(null);
  const [idx, setIdx] = useState<Record<string, [number, number][]> | null>(null);
  useEffect(() => {
    getLibWorks().then(setWorks);
    getLibIdx(bookId).then(setIdx);
  }, [bookId]);

  const hits = useMemo(() => {
    const m = new Map<number, Map<number, number[]>>();
    if (!idx) return m;
    for (let v = vStart; v <= vEnd; v++) {
      for (const [w, s] of idx[`${chapter}:${v}`] || []) {
        if (!m.has(w)) m.set(w, new Map());
        const sm = m.get(w)!;
        if (!sm.has(s)) sm.set(s, []);
        sm.get(s)!.push(v);
      }
    }
    return m;
  }, [idx, chapter, vStart, vEnd]);

  const modern = modernFor(bookId);
  if (!works || !idx) return <p className="text-sm text-muted">Carregando…</p>;
  const order = [...hits.keys()].sort((a, b) => works[a].year - works[b].year);
  return (
    <div className="space-y-4 text-sm">
      <p className="text-xs text-muted">
        Onde Reformadores, puritanos e teólogos reformados citam este trecho — {works.length} obras integrais de domínio público (texto em inglês).{" "}
        <Link href="/biblioteca" className="underline">Abrir a biblioteca</Link>
      </p>
      {order.length === 0 && <p className="text-muted">Nenhuma obra do acervo cita estes versículos diretamente.</p>}
      {order.map((wi) => {
        const w = works[wi];
        const secs = [...hits.get(wi)!.entries()];
        return (
          <section key={wi}>
            <h3 className="font-serif font-semibold">
              {w.author} — <i>{w.title}</i> <span className="text-xs font-normal text-muted">({w.year})</span>
            </h3>
            <ul className="mt-1 space-y-1.5">
              {secs.slice(0, 12).map(([si, vs]) => (
                <Citation key={si} work={w} sec={si} verses={[...new Set(vs)]} bookId={bookId} chapter={chapter} />
              ))}
              {secs.length > 12 && <li className="text-xs text-muted">… e mais {secs.length - 12} seções</li>}
            </ul>
          </section>
        );
      })}
      {modern.length > 0 && (
        <section className="border-t border-line pt-3">
          <h3 className="font-serif font-semibold">Autores reformados modernos</h3>
          <p className="text-xs text-muted">Obras protegidas por direitos autorais: apenas referências e links para os recursos gratuitos oficiais.</p>
          <ul className="mt-1 space-y-1.5">
            {modern.map(({ a, works: ws }) => (
              <li key={a.id}>
                <b>{a.name}</b> <span className="text-xs text-muted">({a.life})</span>
                {ws.map((x) => (
                  <div key={x.title} className="text-xs">
                    📖 <i>{x.title}</i> — {x.ref}
                  </div>
                ))}
                {a.passageLink && (
                  <a href={a.passageLink(book, chapter)} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">
                    Recursos gratuitos sobre {book.en} {chapter} ({a.site?.name.split(" (")[0]}) ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Citation({ work, sec, verses, bookId, chapter }: { work: LibWork; sec: number; verses: number[]; bookId: string; chapter: number }) {
  const [title, setTitle] = useState<string>("");
  const [snip, setSnip] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    getLibToc(work.id).then((t) => setTitle(t[sec] || `Seção ${sec + 1}`));
  }, [work.id, sec]);
  useEffect(() => {
    if (!open || snip !== null) return;
    getLibSection(work.id, sec).then((s) => {
      const text = s.p.join("\n\n");
      const at = findCitation(text, bookId, chapter, verses[0]);
      if (at < 0) return setSnip(s.p[0]?.slice(0, 400) || "");
      const startPara = text.lastIndexOf("\n\n", at);
      const endPara = text.indexOf("\n\n", at);
      let p = text.slice(startPara < 0 ? 0 : startPara + 2, endPara < 0 ? undefined : endPara);
      if (p.length > 900) {
        const rel = at - (startPara < 0 ? 0 : startPara + 2);
        p = "…" + p.slice(Math.max(0, rel - 450), rel + 450) + "…";
      }
      setSnip(p);
    });
  }, [open, snip, work.id, sec, bookId, chapter, verses]);
  return (
    <li className="rounded border border-line p-2">
      <button onClick={() => setOpen(!open)} className="w-full text-left">
        <span className="text-xs text-accent">{open ? "▾" : "▸"}</span> <span className="text-xs">{title || "…"}</span>
        <span className="ml-1 text-[11px] text-muted">v. {verses.join(", ")}</span>
      </button>
      {open && (
        <div className="mt-1">
          <p className="font-reading !text-[0.92rem] !leading-snug">{snip ?? "…"}</p>
          <Link href={`/biblioteca/${work.id}/${sec}?ref=${bookId}.${chapter}.${verses[0]}`} className="text-xs text-accent hover:underline">
            Ler a seção completa →
          </Link>
        </div>
      )}
    </li>
  );
}

const REF = /\b((?:[1-3]|I{1,3})\s?)?([A-Z][a-z]{1,12})\.?\s+([0-9]{1,3}|[ivxlc]{1,8})[.:,]\s?([0-9]{1,3})(?:\s?[-–]\s?([0-9]{1,3}))?/g;
export function findCitation(text: string, bookId: string, chapter: number, verse: number) {
  for (const m of text.matchAll(REF)) {
    const num = (m[1] || "").trim().replace(/^III$/, "3").replace(/^II$/, "2").replace(/^I$/, "1");
    const b = findBook(num + m[2]);
    if (!b || b.id !== bookId) continue;
    const c = /\d/.test(m[3]) ? +m[3] : romanToInt(m[3]);
    const v1 = +m[4];
    const v2 = m[5] ? +m[5] : v1;
    if (c === chapter && verse >= v1 && verse <= v2) return m.index!;
  }
  return -1;
}

export function refHref(token: string, c: number, v: number) {
  const b = findBook(token.replace(/^III/, "3").replace(/^II/, "2").replace(/^I(?=[A-Z])/, "1"));
  if (!b || c > b.chapters || v > b.verses[c - 1]) return null;
  return passageHref({ book: b, chapter: c, vStart: v });
}
