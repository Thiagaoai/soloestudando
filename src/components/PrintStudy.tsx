"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BOOK_BY_ID, formatPassage, passageHref, type Passage } from "@/lib/books";
import { getCommentary, getConfDoc, getConfIdx, getOrig, getText, type ConfDoc } from "@/lib/data";
import { toWords } from "@/lib/words";
import { BOOK_CONTEXT, episodesFor } from "@/data/context";
import { listNotes, type Note } from "@/lib/notes";
import { paragraphs } from "@/lib/html";

const SECTIONS = [
  ["texto", "Texto (Bíblia Livre e KJV)"],
  ["original", "Original palavra por palavra"],
  ["contexto", "Contexto histórico"],
  ["confissoes", "Confissões"],
  ["calvino", "Comentário de Calvino"],
  ["henry", "Comentário de Matthew Henry"],
  ["notas", "Minhas notas"],
] as const;

export function PrintStudy() {
  const sp = useSearchParams();
  const ref = sp.get("ref") || "Jhn.3.16-16";
  const m = ref.match(/^([1-3]?[A-Za-z]+)\.(\d+)(?:\.(\d+)-(\d+))?$/);
  const book = m ? BOOK_BY_ID[m[1]] : undefined;
  const chapter = m ? +m[2] : 1;
  const vStart = m?.[3] ? +m[3] : 1;
  const vEnd = m?.[4] ? +m[4] : book ? book.verses[chapter - 1] : 1;
  const passage: Passage | null = book ? { book, chapter, vStart, vEnd } : null;
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(SECTIONS.map(([k]) => [k, k !== "henry"])));
  const [d, setD] = useState<{
    bl: string[]; kjv: string[]; orig: { v: number; words: ReturnType<typeof toWords> }[];
    conf: { doc: ConfDoc; k: string; v: number }[]; calvin: string; henry: string; notes: Note[];
  } | null>(null);

  useEffect(() => {
    if (!book) return;
    (async () => {
      const [bl, kjv, o, idx, cal, hen, notes] = await Promise.all([
        getText("blivre", book.id), getText("kjv", book.id), getOrig(book.id, chapter).catch(() => null), getConfIdx(book.id),
        getCommentary("john-calvin", book.id, chapter), getCommentary("matthew-henry", book.id, chapter), listNotes({ book: book.id, chapter }),
      ]);
      const vs = Array.from({ length: vEnd - vStart + 1 }, (_, i) => vStart + i);
      const conf: { doc: ConfDoc; k: string; v: number }[] = [];
      const seen = new Set<string>();
      for (const v of vs) for (const [doc, k] of idx[`${chapter}:${v}`] || []) {
        if (seen.has(doc + k)) continue;
        seen.add(doc + k);
        conf.push({ doc: await getConfDoc(doc), k, v });
      }
      const pick = (c: typeof cal) => {
        if (!c) return "";
        const es = c.content.filter((e) => e.type === "verse");
        return es.filter((e, i) => e.number <= vEnd && (es[i + 1]?.number ?? 999) - 1 >= vStart).map((e) => e.content.map((x) => (typeof x === "string" ? x : x.text || "")).join("\n")).join("\n\n");
      };
      setD({
        bl: vs.map((v) => bl[chapter - 1]?.[v - 1] || ""), kjv: vs.map((v) => kjv[chapter - 1]?.[v - 1] || ""),
        orig: o ? vs.map((v) => ({ v, words: toWords(o.lang, o.v[v] || []).filter((w) => w.lang === "he" || w.inNA) })) : [],
        conf, calvin: pick(cal), henry: pick(hen),
        notes: notes.filter((n) => !n.v_start || (n.v_start <= vEnd && (n.v_end ?? n.v_start) >= vStart)),
      });
    })();
  }, [book, chapter, vStart, vEnd]);

  if (!book || !passage) return <p>Referência inválida.</p>;
  const ctx = BOOK_CONTEXT[book.id];
  const clean = (s: string) => s.replace(/^¶\s*/, "").replace(/[[\]‹›]/g, "");
  return (
    <article className="font-reading">
      <div className="no-print mb-6 rounded-lg border border-line bg-panel p-3 font-sans text-sm">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Link href={passageHref(passage)} className="text-accent hover:underline">‹ voltar ao estudo</Link>
          <button onClick={() => window.print()} className="ml-auto rounded bg-accent px-3 py-1.5 text-bg">Imprimir / salvar PDF</button>
        </div>
        <div className="flex flex-wrap gap-3">
          {SECTIONS.map(([k, label]) => (
            <label key={k} className="flex items-center gap-1">
              <input type="checkbox" checked={on[k]} onChange={() => setOn({ ...on, [k]: !on[k] })} /> {label}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">No diálogo de impressão, escolha “Salvar como PDF”.</p>
      </div>

      <header className="mb-6 border-b border-line pb-3">
        <p className="font-sans text-xs uppercase tracking-widest text-gold">Bíblia Reformada — estudo</p>
        <h1 className="font-serif text-3xl font-semibold">{formatPassage(passage)}</h1>
        <p className="font-sans text-xs text-muted">{new Date().toLocaleDateString("pt-BR")}</p>
      </header>
      {!d && <p className="text-muted">Montando o estudo…</p>}
      {d && (
        <div className="space-y-6">
          {on.texto && (
            <section>
              <h2 className="mb-2 font-serif text-xl font-semibold">Texto</h2>
              {d.bl.map((t, i) => (
                <p key={i} className="mb-1"><sup className="mr-1 font-sans text-accent">{vStart + i}</sup>{clean(t)}</p>
              ))}
              <div className="mt-2 text-[0.95rem] text-muted">
                {d.kjv.map((t, i) => (
                  <p key={i} className="mb-1"><sup className="mr-1 font-sans">{vStart + i}</sup>{clean(t)}</p>
                ))}
              </div>
              <p className="font-sans text-[10px] text-muted">Bíblia Livre (CC BY 3.0 BR); King James Version (1769).</p>
            </section>
          )}
          {on.original && d.orig.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-xl font-semibold">Original</h2>
              {d.orig.map((o) => (
                <div key={o.v} className="mb-3">
                  <div className="font-sans text-xs text-accent">v. {o.v}</div>
                  <table className="w-full font-sans text-xs">
                    <tbody>
                      {o.words.map((w) => (
                        <tr key={w.index} className="border-b border-line/50">
                          <td className={`py-0.5 pr-2 ${w.lang === "he" ? "hebrew !text-base text-right" : "greek !text-base"}`}>{w.text}</td>
                          <td className="pr-2 italic">{w.translit}</td>
                          <td className="pr-2">{w.gloss.replace(/[<>]/g, "")}</td>
                          <td className="pr-2 text-accent">{w.strong}</td>
                          <td className="text-muted">{w.morph}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </section>
          )}
          {on.contexto && ctx && (
            <section>
              <h2 className="mb-2 font-serif text-xl font-semibold">Contexto histórico</h2>
              <p><b>Autor:</b> {ctx.autor}</p>
              <p><b>Data:</b> {ctx.data}</p>
              <p><b>Contexto:</b> {ctx.contexto}</p>
              <p><b>Leitura reformada:</b> {ctx.cristo}</p>
              {episodesFor(book.id, chapter).map((e) => (
                <p key={e.title}><b>{e.title}</b> ({e.data}): {e.texto}</p>
              ))}
            </section>
          )}
          {on.confissoes && d.conf.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-xl font-semibold">Nas confissões</h2>
              {d.conf.map(({ doc, k, v }) => {
                const s = doc.sections.find((x) => x.k === k);
                return s ? (
                  <p key={doc.id + k} className="mb-2 text-[0.95rem]">
                    <b>{doc.abbr} {s.label}</b> (v. {v}): {(s.q ? `${s.q} ${s.a}` : s.text || "").replace(/\[\d+\]/g, "")}
                  </p>
                ) : null;
              })}
            </section>
          )}
          {on.calvino && d.calvin && (
            <section>
              <h2 className="mb-2 font-serif text-xl font-semibold">João Calvino</h2>
              <div className="prose-comm text-[0.95rem]" dangerouslySetInnerHTML={{ __html: paragraphs(d.calvin.replace(/([A-Za-z])\?([a-z])/g, "$1æ$2")) }} />
            </section>
          )}
          {on.henry && d.henry && (
            <section>
              <h2 className="mb-2 font-serif text-xl font-semibold">Matthew Henry</h2>
              <div className="prose-comm text-[0.95rem]" dangerouslySetInnerHTML={{ __html: paragraphs(d.henry) }} />
            </section>
          )}
          {on.notas && d.notes.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-xl font-semibold">Minhas notas</h2>
              {d.notes.map((n) => (
                <p key={n.id} className="mb-2 whitespace-pre-wrap">{n.text}</p>
              ))}
            </section>
          )}
        </div>
      )}
    </article>
  );
}
