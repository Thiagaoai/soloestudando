"use client";
// Conclui o login por link de e-mail em qualquer página. O Supabase pode devolver o usuário à Site URL
// (raiz) com o token no fragmento (#access_token=…) ou com ?code=…; como o cliente é carregado sob demanda,
// sem este componente o token ficaria no endereço sem ser aplicado.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getSupabase, supabaseConfigured } from "@/lib/notes";
import { hasStoredSession, syncAfterLogin, syncOnLoad } from "@/lib/sync";

// O SDK usa uma chave por projeto e, nas versões recentes, outra por fluxo simultâneo.
function hasWebVerifier(flowId: string | null) {
  try {
    const project = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname.split(".")[0];
    const key = `sb-${project}-auth-token`;
    return Boolean(
      localStorage.getItem(`${key}-code-verifier`) ||
        (flowId && /^[a-zA-Z0-9_-]{8,64}$/.test(flowId) && localStorage.getItem(`${key}-flow-${flowId}-code-verifier`))
    );
  } catch {
    // Se o navegador bloquear o armazenamento, mantenha o tratamento de login do site.
    return true;
  }
}

const callbackParams = [
  "access_token", "refresh_token", "provider_token", "provider_refresh_token", "id_token", "token", "token_hash",
  "error", "error_description", "error_code",
];
const authCodePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function AuthCallback() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string; appCode?: string } | null>(null);
  const handled = useRef(false);
  useEffect(() => {
    if (!supabaseConfigured || handled.current) return;
    const deletion = window.location.pathname === "/excluir-conta";
    const h = window.location.hash;
    const s = new URLSearchParams(window.location.search);
    const hp = new URLSearchParams(h.startsWith("#") ? h.slice(1) : h);
    const hasToken = hp.has("access_token") || s.has("code");
    const err = hp.get("error_description") || s.get("error_description") || hp.get("error") || s.get("error") ||
      hp.get("error_code") || s.get("error_code");
    if (!hasToken && !err) {
      // já logado em visita anterior: traz destaques e planos da conta (uma vez por aba)
      if (!deletion && hasStoredSession() && !sessionStorage.getItem("br-synced")) {
        sessionStorage.setItem("br-synced", "1");
        syncOnLoad().catch(() => {});
      }
      return;
    }
    handled.current = true;
    const codes = s.getAll("code");
    (async () => {
      if (window.location.pathname === "/" && !h && codes.length && !err && !hasWebVerifier(s.get("sb_flow_id"))) {
        history.replaceState(history.state, "", "/");
        if (codes.length === 1 && authCodePattern.test(codes[0]) && !callbackParams.some((key) => s.has(key))) {
          setMsg({ ok: true, text: "Abra o Solo Estudando no aparelho em que pediu o link.", appCode: codes[0] });
        } else {
          setMsg({ ok: false, text: "Link de acesso inválido. Peça um novo link em Entrar." });
        }
        return;
      }
      const clean = () => {
        s.delete("code");
        for (const key of callbackParams) s.delete(key);
        const qs = s.toString();
        history.replaceState(history.state, "", window.location.pathname + (qs ? `?${qs}` : ""));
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
        {msg.appCode ? (
          <a className="font-medium text-accent underline" href={`soloestudando://auth-callback?code=${encodeURIComponent(msg.appCode)}`} referrerPolicy="no-referrer">
            Continuar no app
          </a>
        ) : (
          <Link href="/meu-estudo" className="text-accent underline">Meu estudo</Link>
        )}
      </span>
      <button onClick={() => setMsg(null)} aria-label="Fechar aviso" className="text-muted">
        ×
      </button>
    </div>
  );
}
