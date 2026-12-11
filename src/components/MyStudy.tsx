"use client";
// "Meu estudo": notas, destaques, planos e histórico, cada item com link de volta ao versículo.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BOOK_BY_ID, formatPassage, passageHref, type Passage } from "@/lib/books";
import { getChapterText } from "@/lib/data";
import { HL_COLORS, setHighlight, useHighlights } from "@/lib/highlights";
import { clearHistory, useHistory } from "@/lib/history";
import { listNotes, type Note } from "@/lib/notes";
import { loadPlan, type Progress } from "@/lib/plans";
import { PLANS } from "@/data/plans";
import { signOut, useAuth } from "@/lib/auth";
import { syncAfterLogin } from "@/lib/sync";
import { LoginForm } from "./LoginForm";
import { DownloadBible } from "./Pwa";

type Tab = "notas" | "destaques" | "planos" | "historico";
const TABS: { id: Tab; label: string }[] = [
  { id: "notas", label: "Notas" },
  { id: "destaques", label: "Destaques" },
  { id: "planos", label: "Planos" },
  { id: "historico", label: "Histórico" },
];

export function MyStudy({ initial = "notas" }: { initial?: Tab }) {
  const [tab, setTab] = useState<Tab>(initial);
  useEffect(() => {
    const h = location.hash.slice(1) as Tab;
    if (TABS.some((t) => t.id === h)) setTab(h);
  }, []);
  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  };
  return (
    <div className="space-y-4">
      <AccountBox />
      <div role="tablist" className="grid grid-cols-4 gap-1 rounded-xl bg-accent-soft/60 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => go(t.id)}
            className={`rounded-lg py-2 text-sm ${tab === t.id ? "bg-panel font-semibold text-accent" : "text-muted"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "notas" && <NotesTab />}
      {tab === "destaques" && <HighlightsTab />}
      {tab === "planos" && <PlansTab />}
      {tab === "historico" && <HistoryTab />}
    </div>
  );
}

function AccountBox() {
  const { ready, email } = useAuth();
  const [msg, setMsg] = useState("");
  if (!ready) return <div className="h-24 animate-pulse rounded-xl bg-accent-soft/50" />;
  if (email)
    return (
      <div className="rounded-xl border border-accent/30 bg-accent-soft/50 p-3 text-sm">
        <p>
          ✓ Guardado na sua conta <b className="break-all">{email}</b>. Notas, destaques e planos aparecem em todos os aparelhos em que você entrar.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            onClick={async () => {
              const r = await syncAfterLogin();
              setMsg(`Sincronizado agora: ${r.notes} nota(s), ${r.hl} destaque(s) e ${r.plans} plano(s) deste aparelho enviados.`);
            }}
            className="rounded-lg border border-line bg-panel px-3 py-1.5"
          >
            Sincronizar agora
          </button>
          <button onClick={() => signOut()} className="rounded-lg border border-line bg-panel px-3 py-1.5">
            Sair
          </button>
          <Link href="/excluir-conta" className="px-2 py-1.5 text-muted underline">Excluir conta</Link>
        </div>
        {msg && <p className="mt-1 text-xs text-accent">{msg}</p>}
      </div>
    );
  return (
    <div className="rounded-xl border border-gold/60 bg-hl/30 p-3">
      <p className="mb-2 text-sm">
        <b>Guardado só neste aparelho.</b> Entre com seu e-mail para não perder nada e ver tudo em outros aparelhos; o que você já fez aqui sobe
        para a conta ao entrar.
      </p>
      <LoginForm compact />
    </div>
  );
}

const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-xl border border-dashed border-line p-4 text-center text-sm text-muted">{children}</p>;

function NotesTab() {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    const load = () => listNotes().then(setNotes);
    load();
    window.addEventListener("br-notes", load);
    window.addEventListener("br-auth", load);
    return () => {
      window.removeEventListener("br-notes", load);
      window.removeEventListener("br-auth", load);
    };
  }, []);
  if (!notes) return <p className="text-muted">Carregando…</p>;
  if (!notes.length) return <Empty>Nenhuma nota ainda. Abra um versículo e toque em <b>Anotar</b>.</Empty>;
  const list = notes.filter((n) => !q || n.text.toLowerCase().includes(q.toLowerCase()));
  const exportJson = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" }));
    a.download = "biblia-reformada-notas.json";
    a.click();
  };
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nas notas…" className="min-w-0 flex-1 rounded-lg border border-line bg-panel px-3 py-2 text-sm" />
        <button onClick={exportJson} className="rounded-lg border border-line px-3 py-2 text-sm">
          Exportar
        </button>
      </div>
      <ul className="space-y-2">
        {list.map((n) => {
          const p: Passage = { book: BOOK_BY_ID[n.book], chapter: n.chapter, vStart: n.v_start ?? undefined, vEnd: n.v_end ?? undefined };
          return (
            <li key={n.id}>
              <Link href={passageHref(p)} className="block rounded-xl border border-line bg-panel p-3 hover:border-accent">
                <span className="text-sm font-semibold text-accent">{formatPassage(p)} →</span>
                <p className="mt-0.5 line-clamp-4 whitespace-pre-wrap text-sm">{n.text}</p>
                <span className="text-[11px] text-muted">{new Date(n.updated_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function HighlightsTab() {
  const hl = useHighlights();
  const items = useMemo(
    () =>
      Object.entries(hl)
        .map(([ref, color]) => {
          const [b, c, v] = ref.split(".");
          return { ref, color, book: BOOK_BY_ID[b], chapter: +c, v: +v };
        })
        .filter((x) => x.book)
        .sort((a, b) => a.book.n - b.book.n || a.chapter - b.chapter || a.v - b.v),
    [hl],
  );
  const [texts, setTexts] = useState<Record<string, string[]>>({});
  useEffect(() => {
    const need = [...new Set(items.map((i) => `${i.book.id}/${i.chapter}`))].filter((k) => !texts[k]).slice(0, 40);
    need.forEach((k) => {
      const [b, c] = k.split("/");
      getChapterText("blivre", b, +c)
        .then((t) => setTexts((s) => ({ ...s, [k]: t })))
        .catch(() => {});
    });
  }, [items, texts]);
  if (!items.length) return <Empty>Nenhum destaque ainda. Abra um versículo e toque em <b>Destacar</b>.</Empty>;
  return (
    <ul className="space-y-2">
      {items.map((i) => {
        const p: Passage = { book: i.book, chapter: i.chapter, vStart: i.v };
        const txt = texts[`${i.book.id}/${i.chapter}`]?.[i.v - 1];
        return (
          <li key={i.ref} className="flex items-stretch gap-2 rounded-xl border border-line bg-panel p-2">
            <span className="w-1.5 shrink-0 rounded-full" style={{ background: HL_COLORS[i.color] || i.color }} aria-label={`cor ${i.color}`} />
            <Link href={passageHref(p)} className="min-w-0 flex-1">
              <span className="text-sm font-semibold text-accent">{formatPassage(p)} →</span>
              {txt && <p className="line-clamp-2 font-reading !text-[0.95rem]">{txt}</p>}
            </Link>
            <button onClick={() => setHighlight(i.book.id, i.chapter, [i.v], null)} className="self-center rounded-lg border border-line px-2 py-1 text-xs text-muted">
              remover
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function PlansTab() {
  const [prog, setProg] = useState<Record<string, Progress | null>>({});
  useEffect(() => {
    const r = () => setProg(Object.fromEntries(PLANS.map((p) => [p.id, loadPlan(p.id)])));
    r();
    window.addEventListener("br-plans", r);
    return () => window.removeEventListener("br-plans", r);
  }, []);
  const active = PLANS.filter((p) => prog[p.id]);
  return (
    <div className="space-y-2">
      {active.length === 0 && <Empty>Nenhum plano em andamento.</Empty>}
      {active.map((p) => {
        const g = prog[p.id]!;
        const pct = Math.round((g.done.length / p.dias) * 100);
        return (
          <Link key={p.id} href={`/planos/${p.id}`} className="block rounded-xl border border-line bg-panel p-3 hover:border-accent">
            <span className="font-semibold">{p.nome} →</span>
            <p className="text-xs text-muted">
              {g.done.length} de {p.dias} dias · iniciado em {new Date(g.start).toLocaleDateString("pt-BR")}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded bg-accent-soft">
              <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
            </div>
          </Link>
        );
      })}
      <Link href="/planos" className="block text-center text-sm text-accent underline">
        Ver todos os planos de leitura
      </Link>
    </div>
  );
}

function HistoryTab() {
  const hist = useHistory();
  if (!hist.length) return <Empty>Os capítulos que você abrir aparecem aqui.</Empty>;
  return (
    <div className="space-y-2">
      <ul className="divide-y divide-line rounded-xl border border-line bg-panel">
        {hist.map((h) => {
          const b = BOOK_BY_ID[h.book];
          if (!b) return null;
          const p: Passage = { book: b, chapter: h.chapter, vStart: h.v };
          return (
            <li key={`${h.book}.${h.chapter}`}>
              <Link href={passageHref(p)} className="flex items-center justify-between px-3 py-2.5 hover:bg-accent-soft/50">
                <span>{formatPassage(p)}</span>
                <span className="text-xs text-muted">{new Date(h.t).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">
        O histórico fica só neste aparelho.{" "}
        <button onClick={clearHistory} className="underline">
          Limpar histórico
        </button>
      </p>
    </div>
  );
}

export function MyStudyFooter() {
  return (
    <div className="mt-8">
      <DownloadBible />
    </div>
  );
}
