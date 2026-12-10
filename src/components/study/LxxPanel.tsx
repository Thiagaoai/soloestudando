"use client";
import { useEffect, useState } from "react";
import { Gloss } from "@/components/Glossary";
import { BOOK_BY_ID } from "@/lib/books";
import { getLxx, getLxxNative, type LxxBook } from "@/lib/data";

const NOTES: Record<string, string> = {
  Jer: "Em Jeremias a LXX é cerca de 1/8 mais curta e põe os oráculos contra as nações (Jr 46–51 no hebraico) logo após 25:13. O alinhamento por versículo pode faltar nos capítulos 25–52; use a leitura na numeração da LXX abaixo.",
  Psa: "Os Salmos na LXX são numerados de forma diferente (Sl 9–10 formam um só; do 11 ao 147 a LXX fica um número atrás). Os títulos aparecem como versículos.",
  Exo: "Êxodo 35–40 (construção do tabernáculo) tem ordem e extensão diferentes na LXX.",
  Pro: "Em Provérbios 24–31 a LXX tem ordem diferente e acréscimos.",
  "1Ki": "1 Reis (3 Reinos na LXX) tem acréscimos e transposições.",
  Est: "Ester grego contém seis acréscimos (A–F) ausentes do hebraico.",
  Dan: "Daniel grego (Teodocião) inclui a Oração de Azarias e o Cântico dos Três Jovens no cap. 3.",
};

export function LxxPanel({ bookId, chapter, vStart, vEnd }: { bookId: string; chapter: number; vStart: number; vEnd: number }) {
  const book = BOOK_BY_ID[bookId];
  const [lxx, setLxx] = useState<LxxBook | null | undefined>(undefined);
  const [native, setNative] = useState<Record<string, [number, string, string][]> | null>(null);
  const [nch, setNch] = useState<string>("");
  const [showNative, setShowNative] = useState(false);

  useEffect(() => {
    getLxx(bookId).then(setLxx).catch(() => setLxx(null));
  }, [bookId]);
  useEffect(() => {
    if (!showNative || native) return;
    getLxxNative(bookId).then((d) => {
      setNative(d);
      // capítulo LXX mais provável: o do primeiro versículo mapeado
      const lab = lxx?.map[`${chapter}:${vStart}`];
      const guess = lab ? lab.replace(/^\S+ /, "").split(":")[0] : String(chapter);
      setNch(d[guess] ? guess : Object.keys(d)[0]);
    });
  }, [showNative, native, bookId, lxx, chapter, vStart]);

  if (lxx === undefined) return <p className="text-sm text-muted">Carregando…</p>;
  if (lxx === null) return <p className="text-sm text-muted">Sem texto da LXX para {book.pt}.</p>;
  const rows: { v: number; g: string; e: string; lab?: string }[] = [];
  for (let v = vStart === 1 && lxx.g[chapter - 1]?.[0] ? 0 : vStart; v <= vEnd; v++) {
    rows.push({ v, g: lxx.g[chapter - 1]?.[v] || "", e: lxx.e[chapter - 1]?.[v] || "", lab: lxx.map[`${chapter}:${v}`] });
  }
  return (
    <div className="space-y-3 text-sm">
      <p className="text-xs text-muted">
        Septuaginta (tradução grega do AT, séc. III–I a.C.), texto grego e tradução inglesa de L. C. L. Brenton (1844/1851, domínio público),
        alinhados à numeração da Almeida/KJV pelas regras de versificação TVTMS (Tyndale House). Os apóstolos citam o AT frequentemente pela LXX.
        <Gloss k="lxx" /> <Gloss k="tvtms" />
      </p>
      {NOTES[bookId] && <p className="rounded border border-gold/50 bg-hl/30 p-2 text-xs">{NOTES[bookId]}</p>}
      {rows.map((r) => (
        <div key={r.v} className="border-t border-line pt-2">
          <div className="text-xs font-semibold text-accent">
            {book.abbr} {chapter}:{r.v === 0 ? "título" : r.v}
            {r.lab && <span className="ml-2 font-normal text-muted">= LXX {r.lab}</span>}
          </div>
          {r.g ? (
            <>
              <p className="greek">{r.g}</p>
              <p className="text-xs italic text-muted">{r.e}</p>
            </>
          ) : (
            <p className="text-xs text-muted">Sem correspondente direto na LXX (ausente ou em outra posição).</p>
          )}
        </div>
      ))}
      <div className="border-t border-line pt-2">
        {!showNative ? (
          <button onClick={() => setShowNative(true)} className="text-accent hover:underline">
            Ler o capítulo na numeração da LXX →
          </button>
        ) : (
          native && (
            <div>
              <label className="text-xs text-muted">
                Capítulo LXX:{" "}
                <select value={nch} onChange={(e) => setNch(e.target.value)} className="rounded border border-line bg-panel px-1 py-0.5">
                  {Object.keys(native)
                    .sort((a, b) => +a - +b)
                    .map((c) => (
                      <option key={c} value={c}>
                        {bookId === "Ezr" && +c > 10 ? `2 Esdras ${c} (= Ne ${+c - 10})` : c}
                      </option>
                    ))}
                </select>
              </label>
              <ol className="mt-2 space-y-1.5">
                {(native[nch] || []).map(([v, g, e]) => (
                  <li key={v}>
                    <span className="mr-1 text-xs font-semibold text-accent">{v}</span>
                    <span className="greek !text-base">{g}</span>
                    <span className="block text-xs italic text-muted">{e}</span>
                  </li>
                ))}
              </ol>
            </div>
          )
        )}
      </div>
    </div>
  );
}
