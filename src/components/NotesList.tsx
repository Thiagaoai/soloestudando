"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BOOK_BY_ID, formatPassage, passageHref, type Passage } from "@/lib/books";
import { syncAfterLogin } from "@/lib/sync";
import { getSupabase, listNotes, storageMode, supabaseConfigured, type Note } from "@/lib/notes";

export function NotesList() {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [mode, setMode] = useState<"supabase" | "local">("local");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");

  const load = () => {
    listNotes().then(setNotes);
    storageMode().then(setMode);
  };
  useEffect(() => {
    load();
    // login concluído pelo link de e-mail (AuthCallback) ou saída em outra aba
    window.addEventListener("br-auth", load);
    return () => window.removeEventListener("br-auth", load);
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const sb = await getSupabase();
    if (!sb) return;
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/notas` } });
    setMsg(error ? `Erro: ${error.message}` : "Enviamos um link de acesso para o seu e-mail.");
  }
  async function logout() {
    const sb = await getSupabase();
    await sb?.auth.signOut();
    load();
  }
  async function sync() {
    const r = await syncAfterLogin();
    setMsg(`Sincronizado: ${r.notes} nota(s), ${r.hl} destaque(s) e ${r.plans} plano(s) deste aparelho enviados; destaques e planos da conta baixados.`);
    load();
  }
  function exportJson() {
    const blob = new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "biblia-reformada-notas.json";
    a.click();
  }

  const filtered = (notes || []).filter((n) => !q || n.text.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-lg border border-line bg-panel p-3 text-sm">
        {mode === "supabase" ? (
          <div className="flex flex-wrap items-center gap-2">
            <span>Notas, destaques e planos sincronizados na sua conta.</span>
            <button onClick={sync} className="rounded border border-line px-2 py-1 hover:bg-accent-soft">
              Sincronizar
            </button>
            <button onClick={logout} className="rounded border border-line px-2 py-1 hover:bg-accent-soft">
              Sair
            </button>
          </div>
        ) : supabaseConfigured ? (
          <form onSubmit={login} className="flex flex-wrap items-center gap-2">
            <span>Notas, destaques e planos ficam salvos neste navegador. Entre com seu e-mail para guardá-los na sua conta e vê-los em outros aparelhos (enviamos um link de acesso, sem senha):</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="rounded border border-line bg-bg px-2 py-1"
            />
            <button className="rounded bg-accent px-3 py-1 text-bg">Receber link</button>
          </form>
        ) : (
          <p>
            Notas, destaques e planos ficam salvos neste navegador. A entrada com e-mail para sincronizar entre aparelhos está temporariamente indisponível.
          </p>
        )}
        {msg && <p className="mt-1 text-xs text-accent">{msg}</p>}
      </div>
      <div className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nas notas…" className="flex-1 rounded border border-line bg-panel px-3 py-1.5 text-sm" />
        <button onClick={exportJson} className="rounded border border-line px-3 py-1.5 text-sm hover:bg-accent-soft">
          Exportar
        </button>
      </div>
      {notes === null && <p className="text-muted">Carregando…</p>}
      {notes && filtered.length === 0 && <p className="text-muted">Nenhuma nota ainda. Abra uma passagem e use a aba “Notas”.</p>}
      <ul className="space-y-3">
        {filtered.map((n) => {
          const p: Passage = { book: BOOK_BY_ID[n.book], chapter: n.chapter, vStart: n.v_start ?? undefined, vEnd: n.v_end ?? undefined };
          if (!p.book) return null;
          return (
            <li key={n.id} className="rounded-lg border border-line bg-panel p-3">
              <div className="flex items-baseline justify-between gap-2">
                <Link href={passageHref(p)} className="font-serif font-semibold text-accent hover:underline">
                  {formatPassage(p)}
                </Link>
                <span className="text-xs text-muted">{new Date(n.updated_at).toLocaleString("pt-BR")}</span>
              </div>
              <p className="mt-1 whitespace-pre-wrap font-reading !text-[0.95rem]">{n.text}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
