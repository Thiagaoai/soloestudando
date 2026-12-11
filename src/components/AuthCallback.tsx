"use client";
// Conclui o login por link de e-mail em qualquer página. O Supabase pode devolver o usuário à Site URL
// (raiz) com o token no fragmento (#access_token=…) ou com ?code=…; como o cliente é carregado sob demanda,
// sem este componente o token ficaria no endereço sem ser aplicado.
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase, supabaseConfigured } from "@/lib/notes";
import { hasStoredSession, syncAfterLogin, syncOnLoad } from "@/lib/sync";

export function AuthCallback() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    if (!supabaseConfigured) return;
    const deletion = window.location.pathname === "/excluir-conta";
    const h = window.location.hash;
    const s = new URLSearchParams(window.location.search);
    const hp = new URLSearchParams(h.startsWith("#") ? h.slice(1) : h);
    const hasToken = hp.has("access_token") || s.has("code");
    const err = hp.get("error_description") || s.get("error_description");
    if (!hasToken && !err) {
      // já logado em visita anterior: traz destaques e planos da conta (uma vez por aba)
      if (!deletion && hasStoredSession() && !sessionStorage.getItem("br-synced")) {
        sessionStorage.setItem("br-synced", "1");
        syncOnLoad().catch(() => {});
      }
      return;
    }
    (async () => {
      const clean = () => {
        s.delete("code");
        s.delete("error");
        s.delete("error_code");
        s.delete("error_description");
        const qs = s.toString();
        history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : ""));
      };
      if (err) {
        clean();
        setMsg({ ok: false, text: `Não foi possível entrar: ${err.replace(/\+/g, " ")}. Peça um novo link em Entrar.` });
        return;
      }
      const sb = await getSupabase(); // cria o cliente, que lê o token do endereço (detectSessionInUrl)
      if (!sb) return;
      if (s.has("code")) await sb.auth.exchangeCodeForSession(s.get("code")!).catch(() => {});
      const { data } = await sb.auth.getSession();
      clean();
      if (data.session && deletion) {
        setMsg({ ok: true, text: "E-mail confirmado. Revise a conta abaixo antes de confirmar a exclusão." });
        window.dispatchEvent(new Event("br-auth"));
      } else if (data.session) {
        const up = await syncAfterLogin().catch(() => ({ notes: 0, hl: 0, plans: 0 }));
        sessionStorage.setItem("br-synced", "1");
        const sent = up.notes + up.hl + up.plans;
        setMsg({
          ok: true,
          text:
            `Você entrou como ${data.session.user.email}. Notas, destaques e planos agora sincronizam entre dispositivos.` +
            (sent ? ` Enviados deste aparelho: ${up.notes} nota(s), ${up.hl} destaque(s), ${up.plans} plano(s).` : ""),
        });
        window.dispatchEvent(new Event("br-auth"));
        window.dispatchEvent(new Event("br-notes"));
      } else {
        setMsg({ ok: false, text: "O link de acesso expirou ou já foi usado. Peça um novo em Entrar." });
      }
    })();
  }, []);
  if (!msg) return null;
  return (
    <div role="status" className={`mx-auto mt-2 flex max-w-3xl items-start gap-2 rounded-lg border px-3 py-2 text-sm ${msg.ok ? "border-accent/40 bg-accent-soft" : "border-gold bg-hl/40"}`}>
      <span className="flex-1">
        {msg.text}{" "}
        <Link href="/meu-estudo" className="text-accent underline">
          Meu estudo
        </Link>
      </span>
      <button onClick={() => setMsg(null)} aria-label="Fechar aviso" className="text-muted">
        ×
      </button>
    </div>
  );
}
