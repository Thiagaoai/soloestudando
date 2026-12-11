"use client";
import { useState, type FormEvent } from "react";

export function SupportForm({ resposta, passagem }: { resposta?: string; passagem?: string }) {
  const denuncia = resposta !== undefined;
  const [tipo, setTipo] = useState(denuncia ? "resposta-knox" : "suporte");
  const [texto, setTexto] = useState(denuncia ? `${passagem}\n\n${resposta}`.slice(0, 6000) : "");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const [protocolo, setProtocolo] = useState("");
  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErro("");
    try {
      const r = await fetch("/api/suporte", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ tipo, mensagem: texto.trim(), email: email.trim() || undefined }),
      });
      const result = await r.json();
      if (!r.ok || !result.protocolo) throw new Error(result.error || "Envio não confirmado.");
      setProtocolo(result.protocolo);
    } catch (err) { setErro(err instanceof Error ? err.message : "Falha de conexão. Tente novamente."); }
    finally { setBusy(false); }
  }
  if (protocolo) return <p role="status" className="break-words py-3 text-sm text-accent">Recebemos sua mensagem. Guarde o protocolo {protocolo}.</p>;
  const campo = "mt-1 block w-full rounded-md border border-line bg-panel px-3 py-2 text-base text-ink";
  return (
    <form onSubmit={enviar} className="space-y-3 py-3 text-sm">
      {!denuncia && <label className="block">Assunto
        <select className={campo} value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="suporte">Ajuda com o app</option><option value="privacidade">Privacidade e dados</option><option value="resposta-knox">Denunciar uma resposta do Knox</option>
        </select>
      </label>}
      <label className="block">{denuncia ? "Trecho que você quer denunciar" : "Mensagem"}
        <textarea required maxLength={6000} rows={denuncia ? 3 : 5} className={campo} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </label>
      <p className="text-xs text-muted">{denuncia ? "Edite o trecho antes de enviá-lo à equipe. A equipe receberá o texto escolhido e o e-mail que você informar." : "Inclua a passagem ou o modelo do aparelho se isso ajudar. Guarde para você senhas e códigos de acesso."}</p>
      <label className="block">E-mail para receber uma resposta (opcional)
        <input className={campo} type="email" maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <button disabled={busy || !texto.trim()} className="rounded-md bg-accent px-4 py-2 font-medium text-bg disabled:opacity-60">
        {busy ? "Enviando…" : denuncia ? "Enviar denúncia" : "Enviar mensagem"}
      </button>
      {erro && <p role="alert" className="text-sm text-gold">{erro}</p>}
    </form>
  );
}
