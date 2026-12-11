"use client";
import { useEffect, useState } from "react";
import { BOOKS } from "@/lib/books";
import { useT } from "@/lib/i18n";

/** registra o service worker (só em produção) e avisa quando há uma versão nova publicada */
export function PwaRegister() {
  const [stale, setStale] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    let reg: ServiceWorkerRegistration | undefined;
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").then((r) => (reg = r)).catch(() => {});
    const check = () => {
      reg?.update().catch(() => {});
      fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => j.v && j.v !== process.env.NEXT_PUBLIC_BUILD_ID && setStale(true))
        .catch(() => {});
    };
    check();
    const onVis = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVis);
    const t = setInterval(check, 15 * 60 * 1000);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      clearInterval(t);
    };
  }, []);
  if (!stale) return null;
  const update = async () => {
    navigator.serviceWorker?.controller?.postMessage({ type: "clear-pages" });
    const regs = (await navigator.serviceWorker?.getRegistrations?.()) || [];
    await Promise.all(regs.map((r) => r.update().catch(() => {})));
    location.reload();
  };
  return (
    <div role="status" className="no-print fixed inset-x-3 top-3 z-50 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-accent/40 bg-panel p-3 text-sm shadow-lg">
      <span className="flex-1">Nova versão do app disponível.</span>
      <button onClick={update} className="rounded-lg bg-accent px-3 py-1.5 font-medium text-bg">
        Atualizar
      </button>
    </div>
  );
}

/** botão para guardar a Bíblia inteira (texto em português, 1.189 capítulos) no aparelho */
export function DownloadBible() {
  const [st, setSt] = useState<{ done: number; total: number } | null>(null);
  const [err, setErr] = useState("");
  const t = useT();
  async function run() {
    setErr("");
    const reg = await navigator.serviceWorker?.ready.catch(() => null);
    if (!reg?.active) return setErr("Disponível depois que o app carregar uma vez (ou instale-o na tela inicial).");
    const urls = BOOKS.flatMap((b) => Array.from({ length: b.chapters }, (_, i) => [`/estudo/${b.slug}/${i + 1}`, `/data/text/blivre/${b.id}/${i + 1}.json`]));
    const ch = new MessageChannel();
    ch.port1.onmessage = (e) => setSt(e.data);
    setSt({ done: 0, total: urls.length });
    reg.active.postMessage({ type: "download-bible", urls }, [ch.port2]);
  }
  return (
    <div className="rounded-lg border border-line bg-panel p-3 text-sm">
      <p className="font-medium">{t("offlineTitle")}</p>
      <p className="text-muted">{t("offlineText")}</p>
      <button onClick={run} disabled={!!st && st.done < st.total} className="mt-2 rounded bg-accent px-3 py-1 text-bg disabled:opacity-60">
        {st ? (st.done < st.total ? `${t("offlineBusy")} ${st.done} ${t("of")} ${st.total}` : t("offlineDone")) : t("offlineBtn")}
      </button>
      {err && <p className="mt-1 text-xs text-muted">{err}</p>}
    </div>
  );
}
