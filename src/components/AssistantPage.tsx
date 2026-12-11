"use client";
// Página do Knox, o assistente de estudo (IA): escolhe a passagem (da pergunta, do link ou da última leitura) e conversa sobre ela.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BOOK_BY_ID, formatPassage, parseReference, passageHref, type Passage } from "@/lib/books";
import { useHistory } from "@/lib/history";
import { AssistantPanel } from "./study/AssistantPanel";
import { IconAsk } from "./Icons";

/** procura uma referência dentro da pergunta ("o que Rm 8:28 ensina?") */
function refInText(q: string): Passage | null {
  const re = /((?:[1-3]\s?)?[A-Za-zÀ-ÿ]{2,}\.?\s*\d{1,3}(?:\s*[:.]\s*\d{1,3}(?:\s*-\s*\d{1,3})?)?)/g;
  for (const m of q.matchAll(re)) {
    const r = parseReference(m[1]);
    if (r.ok) return r.passage;
  }
  return null;
}

export function AssistantPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const hist = useHistory();
  const q = sp.get("q") || "";
  const refParam = sp.get("ref") || "";
  const [edit, setEdit] = useState("");
  const [err, setErr] = useState("");
  const passage = useMemo<Passage>(() => {
    const fromRef = refParam ? parseReference(refParam) : null;
    if (fromRef?.ok) return fromRef.passage;
    const inQ = q ? refInText(q) : null;
    if (inQ) return inQ;
    const h = hist[0];
    if (h && BOOK_BY_ID[h.book]) return { book: BOOK_BY_ID[h.book], chapter: h.chapter, vStart: h.v || 1 };
    return { book: BOOK_BY_ID.Jhn, chapter: 3, vStart: 16 };
  }, [refParam, q, hist]);
  const vStart = passage.vStart ?? 1;
  const vEnd = passage.vEnd ?? vStart;
  useEffect(() => setEdit(formatPassage(passage)), [passage]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-bg">
          <IconAsk className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-serif text-3xl font-semibold leading-tight">Knox</h1>
          <p className="text-sm text-muted">Seu assistente de estudo (IA). Pergunte sobre qualquer passagem: as respostas usam só o material do app (texto, original, léxicos, comentários e confissões) e citam as fontes.</p>
        </div>
      </div>
      <p className="rounded-lg bg-accent-soft/60 px-3 py-2 text-xs text-muted">
        O nome é uma homenagem a John Knox (1514–1572), o reformador escocês. O Knox é um programa de inteligência artificial: não é John Knox, não
        fala por ele e pode errar. Confira sempre as fontes citadas [S#].
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const r = parseReference(edit);
          if (!r.ok) return setErr(r.error);
          setErr("");
          router.push(`/assistente?ref=${encodeURIComponent(formatPassage(r.passage))}`);
        }}
        className="rounded-xl border border-line bg-panel p-3"
      >
        <label className="text-xs font-semibold uppercase tracking-wide text-muted">Passagem em estudo</label>
        <div className="mt-1 flex gap-2">
          <input value={edit} onChange={(e) => setEdit(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-base" aria-label="Passagem" />
          <button className="shrink-0 rounded-lg border border-line px-3 py-2 text-sm hover:bg-accent-soft">Trocar</button>
        </div>
        {err && <p className="mt-1 text-xs text-gold">{err}</p>}
        <Link href={passageHref(passage)} className="mt-2 inline-block text-sm text-accent hover:underline">
          Abrir {formatPassage(passage)} no estudo →
        </Link>
      </form>
      <div className="rounded-xl border border-line bg-panel p-3">
        <AssistantPanel bookId={passage.book.id} chapter={passage.chapter} vStart={vStart} vEnd={vEnd} initialQuestion={q || undefined} />
      </div>
    </div>
  );
}
