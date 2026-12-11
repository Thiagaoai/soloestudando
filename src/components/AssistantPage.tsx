"use client";
// Página do Knox, o assistente de estudo (IA): escolhe a passagem (da pergunta, do link, da conversa salva ou da última leitura),
// conversa sobre ela e guarda as conversas (no aparelho e, com login, na conta).
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BOOK_BY_ID, formatPassage, parseReference, passageHref, type Passage } from "@/lib/books";
import { useHistory } from "@/lib/history";
import { useAuth } from "@/lib/auth";
import { deleteConversation, useConversations, type Conversation } from "@/lib/knox";
import { AssistantPanel } from "./study/AssistantPanel";
import knoxPortrait from "../../public/images/knox-retrato.webp";
import { IconHistory, IconClose } from "./Icons";

/** procura uma referência dentro da pergunta ("o que Rm 8:28 ensina?") */
function refInText(q: string): Passage | null {
  const re = /((?:[1-3]\s?)?[A-Za-zÀ-ÿ]{2,}\.?\s*\d{1,3}(?:\s*[:.]\s*\d{1,3}(?:\s*-\s*\d{1,3})?)?)/g;
  for (const m of q.matchAll(re)) {
    const r = parseReference(m[1]);
    if (r.ok) return r.passage;
  }
  return null;
}

function when(iso: string) {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (days < 1) return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (days < 7) return d.toLocaleDateString("pt-BR", { weekday: "short" });
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
}

function ConversationList({ list, current, onPick }: { list: Conversation[]; current?: string; onPick: () => void }) {
  const { email } = useAuth();
  return (
    <div className="space-y-2">
      <Link href="/assistente" onClick={onPick} className="block rounded-xl bg-ember px-3 py-2 text-center text-sm font-semibold text-white hover:opacity-90">
        + Nova conversa
      </Link>
      {list.length === 0 && <p className="px-1 text-xs text-muted">Suas conversas com o Knox aparecem aqui.</p>}
      <ul className="max-h-[60vh] space-y-1 overflow-y-auto">
        {list.map((c) => (
          <li key={c.id} className={`group flex items-start gap-1 rounded-xl border ${c.id === current ? "border-accent bg-accent-soft/60" : "border-transparent hover:border-line"}`}>
            <Link href={`/assistente?c=${c.id}`} onClick={onPick} className="min-w-0 flex-1 px-2.5 py-2">
              <span className="block truncate text-sm font-medium">{c.title}</span>
              <span className="block text-xs text-muted">
                {c.passage} · {when(c.updated_at)}
              </span>
            </Link>
            <button
              onClick={() => confirm("Apagar esta conversa?") && deleteConversation(c.id)}
              className="mr-1 mt-1.5 rounded-md p-1 text-muted opacity-60 hover:bg-accent-soft hover:text-accent group-hover:opacity-100"
              aria-label={`Apagar a conversa “${c.title}”`}
            >
              <IconClose className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <p className="px-1 text-[11px] text-muted">
        {email ? "Salvas na sua conta: aparecem em qualquer aparelho em que você entrar." : (
          <>
            Salvas neste aparelho. <Link href="/entrar" className="text-accent hover:underline">Entre</Link> para guardá-las na sua conta.
          </>
        )}
      </p>
    </div>
  );
}

export function AssistantPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const hist = useHistory();
  const convs = useConversations();
  const q = sp.get("q") || "";
  const refParam = sp.get("ref") || "";
  const cParam = sp.get("c") || "";
  const conv = cParam ? convs.find((c) => c.id === cParam) || null : null;
  const [edit, setEdit] = useState("");
  const [err, setErr] = useState("");
  const [showList, setShowList] = useState(false);
  const passage = useMemo<Passage>(() => {
    if (conv && BOOK_BY_ID[conv.book]) return { book: BOOK_BY_ID[conv.book], chapter: conv.chapter, vStart: conv.v_start, vEnd: conv.v_end };
    const fromRef = refParam ? parseReference(refParam) : null;
    if (fromRef?.ok) return fromRef.passage;
    const inQ = q ? refInText(q) : null;
    if (inQ) return inQ;
    const h = hist[0];
    if (h && BOOK_BY_ID[h.book]) return { book: BOOK_BY_ID[h.book], chapter: h.chapter, vStart: h.v || 1 };
    return { book: BOOK_BY_ID.Jhn, chapter: 3, vStart: 16 };
  }, [conv, refParam, q, hist]);
  const vStart = passage.vStart ?? 1;
  const vEnd = passage.vEnd ?? vStart;
  useEffect(() => setEdit(formatPassage(passage)), [passage]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-5">
          <Image src={knoxPortrait} alt="Retrato de John Knox, em gravura de William Holl" unoptimized loading="eager" className="h-auto w-24 shrink-0 rounded-sm sm:w-28" />
          <div className="min-w-0 flex-1">
            <h1 className="font-[family-name:var(--font-reading)] text-4xl font-medium leading-tight tracking-tight sm:text-5xl">Knox</h1>
            <p className="mt-1 text-sm text-muted">Seu assistente de estudo bíblico com IA.</p>
            <button onClick={() => setShowList(!showList)} className="mt-1 flex min-h-9 items-center gap-1.5 text-sm text-accent hover:underline lg:hidden" aria-expanded={showList}>
              <IconHistory className="h-4 w-4" /> Conversas{convs.length ? ` (${convs.length})` : ""}
            </button>
          </div>
        </div>
        {showList && (
          <div className="rise rounded-lg border border-line bg-panel p-3 lg:hidden">
            <ConversationList list={convs} current={conv?.id} onPick={() => setShowList(false)} />
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const r = parseReference(edit);
            if (!r.ok) return setErr(r.error);
            setErr("");
            router.push(`/assistente?ref=${encodeURIComponent(formatPassage(r.passage))}`);
          }}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border border-line bg-panel px-3 py-2 sm:flex sm:flex-wrap"
        >
          <label htmlFor="knox-passagem" className="text-xs font-semibold uppercase tracking-wide text-muted">
            Passagem
          </label>
          <input id="knox-passagem" value={edit} onChange={(e) => setEdit(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-1.5 text-base" />
          <button className="shrink-0 justify-self-end rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-accent-soft">Trocar</button>
          <Link href={passageHref(passage)} className="col-start-2 row-start-1 shrink-0 text-sm text-accent hover:underline">
            Abrir no estudo →
          </Link>
          {err && <p className="col-span-2 w-full text-xs text-gold">{err}</p>}
        </form>
        <div className="rounded-lg border border-line bg-panel p-3 sm:p-4">
          <AssistantPanel
            key={conv?.id || `${formatPassage(passage)}|${q}`}
            bookId={passage.book.id}
            chapter={passage.chapter}
            vStart={vStart}
            vEnd={vEnd}
            initialQuestion={conv ? undefined : q || undefined}
            conversation={conv}
          />
        </div>
        <p className="text-xs text-muted">
          O nome é uma homenagem a John Knox (1514–1572), o reformador escocês. O Knox é um programa de inteligência artificial: não é John Knox, não fala por
          ele e pode errar. <Link href="/fontes#retrato-knox" className="underline underline-offset-2">Fonte do retrato</Link>
        </p>
      </div>
      <aside className="hidden lg:block">
        <div className="sticky top-20 rounded-lg border border-line bg-panel p-3">
          <h2 className="mb-2 flex items-center gap-1.5 px-1 font-serif text-lg font-semibold tracking-tight">
            <IconHistory className="h-4 w-4 text-accent" /> Suas conversas
          </h2>
          <ConversationList list={convs} current={conv?.id} onPick={() => {}} />
        </div>
      </aside>
    </div>
  );
}
