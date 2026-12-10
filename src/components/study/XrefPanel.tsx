"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BOOK_BY_ID, parseStepRef, passageHref, stepRefLabel } from "@/lib/books";
import { getText, getXrefs } from "@/lib/data";

export function XrefPanel({ bookId, chapter, vStart, vEnd }: { bookId: string; chapter: number; vStart: number; vEnd: number }) {
  const [x, setX] = useState<Record<string, [string, number][]> | null>(null);
  const [limit, setLimit] = useState(20);
  useEffect(() => {
    getXrefs(bookId).then(setX);
  }, [bookId]);

  const list = useMemo(() => {
    if (!x) return [];
    const m = new Map<string, { ref: string; votes: number; from: number[] }>();
    for (let v = vStart; v <= vEnd; v++) {
      for (const [ref, votes] of x[`${chapter}:${v}`] || []) {
        const e = m.get(ref) || { ref, votes: 0, from: [] };
        e.votes += votes;
        e.from.push(v);
        m.set(ref, e);
      }
    }
    return [...m.values()].sort((a, b) => b.votes - a.votes);
  }, [x, chapter, vStart, vEnd]);

  if (!x) return <p className="text-sm text-muted">Carregando…</p>;
  if (!list.length) return <p className="text-sm text-muted">Sem referências cruzadas para este trecho.</p>;
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">
        Referências cruzadas (OpenBible.info, baseado no Treasury of Scripture Knowledge e votos de leitores), ordenadas por relevância.
      </p>
      <ul className="space-y-2">
        {list.slice(0, limit).map((e) => (
          <XrefItem key={e.ref} refStr={e.ref} from={vStart !== vEnd ? e.from : []} />
        ))}
      </ul>
      {list.length > limit && (
        <button onClick={() => setLimit(limit + 30)} className="text-sm text-accent hover:underline">
          Mostrar mais ({list.length - limit})
        </button>
      )}
    </div>
  );
}

function XrefItem({ refStr, from }: { refStr: string; from: number[] }) {
  const p = parseStepRef(refStr);
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    if (!p) return;
    getText("blivre", p.book.id)
      .then((d) => {
        const ch = d[p.chapter - 1] || [];
        const vs: string[] = [];
        const end = refStr.split("-")[1]?.includes(".") ? p.vStart! + 3 : p.vEnd!;
        for (let v = p.vStart!; v <= Math.min(end, p.vStart! + 3); v++) if (ch[v - 1]) vs.push(ch[v - 1]);
        setText(vs.join(" ") + (end > p.vStart! + 3 ? " …" : ""));
      })
      .catch(() => setText(""));
  }, [refStr]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return null;
  return (
    <li className="text-sm">
      <Link href={passageHref(p)} className="font-semibold text-accent hover:underline">
        {stepRefLabel(refStr)}
      </Link>
      {from.length > 0 && <span className="ml-1 text-[11px] text-muted">(de v. {from.join(", ")})</span>}
      <span className="ml-1 text-[11px] text-muted">{BOOK_BY_ID[p.book.id].testament}</span>
      <p className="font-reading !text-[0.92rem] !leading-snug text-ink/90">{text ?? "…"}</p>
    </li>
  );
}
