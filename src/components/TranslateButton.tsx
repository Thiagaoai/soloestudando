"use client";
import { useState } from "react";

const PREFIX = "br-tr:";
async function hash(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b).slice(0, 12), (x) => x.toString(16).padStart(2, "0")).join("");
}

/** Botão "Traduzir para português": chama /api/traduzir e guarda o resultado no navegador. */
export function TranslateButton({ text, source }: { text: string; source?: string }) {
  const [state, setState] = useState<{ status: "idle" | "loading" | "done" | "error"; out?: string; msg?: string }>({ status: "idle" });
  const [show, setShow] = useState(true);

  async function run() {
    const key = PREFIX + (await hash(text));
    try {
      const c = localStorage.getItem(key);
      if (c) return setState({ status: "done", out: c });
    } catch {}
    setState({ status: "loading" });
    try {
      const r = await fetch("/api/traduzir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text.slice(0, 24000), source }) });
      const j = await r.json();
      if (!r.ok) return setState({ status: "error", msg: j.error || "Falha na tradução." });
      try {
        localStorage.setItem(key, j.text);
      } catch {}
      setState({ status: "done", out: j.text });
    } catch {
      setState({ status: "error", msg: "Sem conexão." });
    }
  }

  if (state.status === "done")
    return (
      <div className="mt-1 rounded border border-accent/30 bg-accent-soft/40 p-2">
        <div className="mb-1 flex items-center justify-between text-[11px] uppercase tracking-wide text-muted">
          <span>Português · tradução automática</span>
          <button onClick={() => setShow(!show)} className="normal-case hover:text-accent">
            {show ? "ocultar" : "mostrar"}
          </button>
        </div>
        {show && (
          <div className="font-reading !text-[0.95rem] !leading-relaxed">
            {state.out!.split(/\n{2,}/).map((p, i) => (
              <p key={i} className="mb-2 whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  return (
    <div className="mt-1 text-xs">
      <button onClick={run} disabled={state.status === "loading"} className="rounded-full border border-line px-2.5 py-0.5 text-muted hover:bg-accent-soft hover:text-accent disabled:opacity-60">
        {state.status === "loading" ? "Traduzindo…" : "Traduzir para português"}
      </button>
      {state.status === "error" && <span className="ml-2 text-muted">{state.msg}</span>}
    </div>
  );
}
