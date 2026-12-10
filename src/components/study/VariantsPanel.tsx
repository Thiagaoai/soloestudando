"use client";
import type { Word } from "@/lib/words";
import { Gloss } from "@/components/Glossary";

/** Diferenças entre o Textus Receptus (Scrivener 1894) e o texto crítico (NA27/28) por versículo, a partir do TAGNT. */
export function VariantsPanel({ words, vStart, vEnd, onWord }: { words: Record<number, Word[]>; vStart: number; vEnd: number; onWord: (w: Word, v: number) => void }) {
  const rows: { v: number; trOnly: Word[]; naOnly: Word[]; changed: Word[] }[] = [];
  for (let v = vStart; v <= vEnd; v++) {
    const ws = words[v] || [];
    const trOnly = ws.filter((w) => !w.inNA && /K/.test(w.type || ""));
    const naOnly = ws.filter((w) => !w.inTR && /N/.test(w.type || ""));
    const changed = ws.filter((w) => w.inNA && /\(K\)/.test(w.type || ""));
    if (trOnly.length || naOnly.length || changed.length) rows.push({ v, trOnly, naOnly, changed });
  }
  return (
    <div className="space-y-3 text-sm">
      <p className="text-xs text-muted">
        Compara o <b>Textus Receptus</b> (Scrivener 1894, base da KJV e da Almeida antiga) com o <b>texto crítico</b> (Nestle-Aland 27/28). Só
        aparecem diferenças que afetam a tradução, segundo o TAGNT (Tyndale House/STEPBible). Diferenças de grafia ou ordem não são listadas.
        <Gloss k="tr" />
      </p>
      {rows.length === 0 && <p className="text-muted">Nenhuma diferença significativa neste trecho.</p>}
      {rows.map((r) => (
        <div key={r.v} className="rounded-lg border border-line p-2">
          <div className="mb-1 text-xs font-semibold text-accent">v. {r.v}</div>
          {r.trOnly.length > 0 && (
            <Row label="Só no TR" words={r.trOnly} v={r.v} onWord={onWord} />
          )}
          {r.naOnly.length > 0 && (
            <Row label="Só no texto crítico" words={r.naOnly} v={r.v} onWord={onWord} />
          )}
          {r.changed.map((w) => (
            <div key={w.index} className="mt-1">
              <span className="text-xs text-muted">Leitura diferente: </span>
              <button onClick={() => onWord(w, r.v)} className="greek !text-base text-accent hover:underline">
                {w.text}
              </button>{" "}
              <span className="text-xs">“{w.gloss}”</span>
              {w.variant && <div className="text-xs text-muted">TR/outras: {w.variant}</div>}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Row({ label, words, v, onWord }: { label: string; words: Word[]; v: number; onWord: (w: Word, v: number) => void }) {
  return (
    <div className="mt-1">
      <span className="text-xs text-muted">{label}: </span>
      {words.map((w) => (
        <button key={w.index} onClick={() => onWord(w, v)} className="greek !text-base mr-1 text-accent hover:underline">
          {w.text}
        </button>
      ))}
      <div className="text-xs">“{words.map((w) => w.gloss).join(" ")}”</div>
    </div>
  );
}
