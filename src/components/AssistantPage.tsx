"use client";
// Página do Knox, o assistente de estudo (IA): escolhe a passagem (da pergunta, do link, da conversa salva ou da última leitura),
// conversa sobre ela e guarda as conversas (no aparelho e, com login, na conta).
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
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

function ConversationList({ list, current, onPick, onNew }: { list: Conversation[]; current?: string; onPick: () => void; onNew: () => void }) {
  const { email } = useAuth();
  return (
    <div className="space-y-2">
      <Link href="/assistente" onClick={onNew} className="inline-block py-1 text-sm font-medium text-accent hover:underline">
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
  const [editPassage, setEditPassage] = useState(false);
  const [newChat, setNewChat] = useState(0);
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

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-5">
        <Image src={knoxPortrait} alt="Retrato de John Knox, em gravura de William Holl" unoptimized loading="eager" className="h-auto w-16 shrink-0 rounded-md sm:w-20" />
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl font-medium leading-tight tracking-[-0.055em] sm:text-5xl">Knox</h1>
          <p className="mt-1 text-sm text-muted">Assistente de estudo bíblico com IA</p>
        </div>
        <button onClick={() => setShowList(!showList)} className="flex min-h-10 items-center gap-2 text-sm text-muted hover:text-accent" aria-expanded={showList} aria-controls="knox-historico">
          <IconHistory className="h-4 w-4" /> Conversas
        </button>
      </div>
      <section id="knox-historico" aria-label="Suas conversas" hidden={!showList} className="mt-6 border-y border-line py-3">
        <ConversationList
          list={convs}
          current={conv?.id}
          onPick={() => setShowList(false)}
          onNew={() => {
            setShowList(false);
            if (!q && !cParam) setNewChat((n) => n + 1);
          }}
        />
      </section>
      <div className="mt-8 border-y border-line py-2.5 sm:mt-10">
        <div className="flex flex-wrap items-center gap-x-3">
          <span className="text-sm text-muted">Passagem</span>
          <Link href={passageHref(passage)} className="text-sm font-semibold text-accent hover:underline" title="Abrir no estudo">
            {formatPassage(passage)}
          </Link>
          <button
            onClick={() => { setEditPassage(!editPassage); setEdit(formatPassage(passage)); setErr(""); }}
            aria-expanded={editPassage}
            aria-controls="knox-escolher-passagem"
            className="ml-auto min-h-9 text-sm text-muted hover:text-accent"
          >
            {editPassage ? "Cancelar" : "Trocar passagem"}
          </button>
        </div>
        <form
          id="knox-escolher-passagem"
          hidden={!editPassage}
          onSubmit={(e) => {
            e.preventDefault();
            const r = parseReference(edit);
            if (!r.ok) return setErr(r.error);
            setErr("");
            setEditPassage(false);
            router.push(`/assistente?ref=${encodeURIComponent(formatPassage(r.passage))}`);
          }}
        >
          <div className="flex gap-2 pb-2 pt-1">
            <label htmlFor="knox-passagem" className="sr-only">Nova passagem</label>
            <input id="knox-passagem" value={edit} onChange={(e) => setEdit(e.target.value)} className="w-0 flex-1 rounded-md border border-line bg-panel px-3 py-2 text-base" />
            <button className="rounded-md px-3 text-sm font-medium text-accent hover:bg-accent-soft">Aplicar</button>
          </div>
          {err && <p role="alert" className="mb-2 text-sm text-gold">{err}</p>}
        </form>
      </div>
      <div className="mt-7 sm:mt-10">
        <AssistantPanel
          key={conv?.id || `${formatPassage(passage)}|${q}|${newChat}`}
          bookId={passage.book.id}
          chapter={passage.chapter}
          vStart={vStart}
          vEnd={vEnd}
          initialQuestion={conv ? undefined : q || undefined}
          conversation={conv}
          showGreetingAvatar={false}
        />
      </div>
      <p className="mt-10 text-xs leading-relaxed text-muted">
        O nome homenageia o reformador escocês John Knox. <Link href="/fontes#retrato-knox" className="underline underline-offset-2">Fonte do retrato</Link>
      </p>
    </div>
  );
}
