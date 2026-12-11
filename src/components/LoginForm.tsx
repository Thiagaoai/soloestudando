"use client";
import { useState } from "react";
import { requestLoginLink } from "@/lib/auth";

/** Entrada sem senha: o usuário recebe um link no e-mail. */
export function LoginForm({ compact, forDeletion = false }: { compact?: boolean; forDeletion?: boolean }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const err = await requestLoginLink(email.trim(), forDeletion);
    setBusy(false);
    setMsg(err ? { ok: false, text: err } : { ok: true, text: `Enviamos um link de acesso para ${email.trim()}. Abra o e-mail neste aparelho e toque no link.` });
  }
  return (
    <form onSubmit={submit} className="space-y-2">
      {!compact && (
        <p className="text-sm text-muted">
          Sem senha: digite seu e-mail e enviaremos um link de acesso. Suas notas, destaques e planos ficam guardados na sua conta e aparecem em
          qualquer aparelho em que você entrar.
        </p>
      )}
      <div className="flex gap-2">
        <input
          type="email"
          aria-label="E-mail da conta"
          required
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-2.5 text-base"
        />
        <button disabled={busy} className="shrink-0 rounded-lg bg-accent px-4 py-2.5 font-medium text-bg disabled:opacity-60">
          {busy ? "Enviando…" : "Receber link"}
        </button>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-accent" : "text-gold"}`}>{msg.text}</p>}
    </form>
  );
}
