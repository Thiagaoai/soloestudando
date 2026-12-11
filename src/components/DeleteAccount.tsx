"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { getSupabase } from "@/lib/notes";
import { LoginForm } from "./LoginForm";

export function DeleteAccount() {
  const { email, ready } = useAuth();
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const [deleted, setDeleted] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem("br-conta-excluida")) {
      sessionStorage.removeItem("br-conta-excluida");
      setDeleted(true);
    }
  }, []);
  async function apagar() {
    if (!confirmed || busy) return;
    setBusy(true);
    setErro("");
    try {
      const sb = await getSupabase();
      const session = (await sb?.auth.getSession())?.data.session;
      if (!session || session.user.email !== email) throw new Error("Entre novamente na conta que deseja excluir.");
      const response = await fetch("/api/conta", { method: "DELETE", headers: { authorization: `Bearer ${session.access_token}` } });
      if (response.status !== 204) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Não foi possível confirmar a exclusão.");
      }
      setDeleted(true);
      await sb?.auth.signOut({ scope: "local" }).catch(() => {});
      for (const key of Object.keys(localStorage)) {
        if (["br-notes", "br-knox", "br-highlights", "br-history"].includes(key) || key.startsWith("br-plan-")) localStorage.removeItem(key);
      }
      sessionStorage.removeItem("br-synced");
      window.dispatchEvent(new Event("br-auth"));
      // Limpa também os caches de notas e destaques que ficam na memória desta aba.
      sessionStorage.setItem("br-conta-excluida", "1");
      location.replace("/excluir-conta");
    } catch (e) { setErro(e instanceof Error ? e.message : "Falha de conexão. Tente novamente."); }
    finally { setBusy(false); }
  }
  if (deleted) return <p role="status" className="text-accent">Conta excluída. O Solo Estudando continua disponível para leitura sem login.</p>;
  if (!ready) return <p>Verificando sua sessão…</p>;
  if (!email) return <div className="space-y-3">
    <p>Confirme o e-mail da conta. Enviaremos um link de acesso para você autorizar a exclusão. Se o link abrir “Meu estudo”, escolha “Excluir conta”.</p>
    <LoginForm compact forDeletion />
  </div>;
  return (
    <div className="space-y-4">
      <p>Conta conectada: <strong className="break-all">{email}</strong></p>
      <label className="flex items-start gap-2"><input className="mt-1.5" type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
        <span>Quero excluir definitivamente esta conta, seus dados sincronizados e as cópias dos meus dados de estudo neste navegador.</span>
      </label>
      <button onClick={apagar} disabled={!confirmed || busy} className="rounded-md bg-accent px-4 py-2 text-bg disabled:opacity-50">
        {busy ? "Excluindo…" : "Excluir minha conta definitivamente"}
      </button>
      {erro && <p role="alert" className="text-gold">{erro}</p>}
    </div>
  );
}
