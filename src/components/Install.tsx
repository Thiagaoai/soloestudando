"use client";
// Instalação do app: Android/Chrome usa o evento beforeinstallprompt; iPhone/iPad (Safari) não tem esse
// evento, então mostramos os passos Compartilhar → Adicionar à Tela de Início.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconClose, IconDownload, IconPlusSquare, IconShare } from "./Icons";

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
let deferred: BIP | null = null;
const subs = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BIP;
    subs.forEach((f) => f());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    subs.forEach((f) => f());
  });
}

export function platform(): "installed" | "ios" | "ios-other" | "android" | "other" {
  if (typeof window === "undefined") return "other";
  const nav = navigator as Navigator & { standalone?: boolean };
  if (matchMedia("(display-mode: standalone)").matches || nav.standalone) return "installed";
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) return /CriOS|FxiOS|EdgiOS/.test(ua) ? "ios-other" : "ios";
  if (/Android/.test(ua)) return "android";
  return "other";
}

export function useInstall() {
  const [, force] = useState(0);
  const [plat, setPlat] = useState<ReturnType<typeof platform>>("other");
  useEffect(() => {
    setPlat(platform());
    const f = () => force((n) => n + 1);
    subs.add(f);
    return () => void subs.delete(f);
  }, []);
  return {
    plat,
    canPrompt: !!deferred,
    prompt: async () => {
      if (!deferred) return false;
      await deferred.prompt();
      const r = await deferred.userChoice;
      deferred = null;
      return r.outcome === "accepted";
    },
  };
}

const DISMISS = "br-install-dismissed";
/** Banner discreto acima da barra de baixo; some por 14 dias se fechado. */
export function InstallBanner() {
  const { plat, canPrompt, prompt } = useInstall();
  const path = usePathname() || "";
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    try {
      const t = Number(localStorage.getItem(DISMISS) || 0);
      setHidden(Date.now() - t < 14 * 86400000);
    } catch {
      setHidden(false);
    }
  }, []);
  const show = !hidden && !path.startsWith("/instalar") && !path.startsWith("/estudo") && (canPrompt || plat === "ios");
  if (!show) return null;
  const close = () => {
    setHidden(true);
    try {
      localStorage.setItem(DISMISS, String(Date.now()));
    } catch {}
  };
  return (
    <div className="no-print fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-line bg-panel p-3 shadow-lg xl:bottom-4">
      <img src="/icons/icon-192.png" alt="" className="h-11 w-11 rounded-xl" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">Instalar a Bíblia Reformada</p>
        <p className="text-xs text-muted">Abre em tela cheia, direto da tela inicial, e funciona offline.</p>
      </div>
      {canPrompt ? (
        <button onClick={async () => (await prompt()) && close()} className="shrink-0 rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-bg">
          Instalar
        </button>
      ) : (
        <Link href="/instalar" className="shrink-0 rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-bg">
          Como instalar
        </Link>
      )}
      <button onClick={close} aria-label="Agora não" className="shrink-0 rounded-full p-1 text-muted">
        <IconClose className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Ilustração de um passo (moldura de celular simplificada). */
function Step({ n, title, children, pic }: { n: number; title: string; children: React.ReactNode; pic: React.ReactNode }) {
  return (
    <li className="flex gap-3 rounded-xl border border-line bg-panel p-3">
      <div className="grid w-28 shrink-0 place-items-center rounded-lg bg-bg p-2">{pic}</div>
      <div className="text-sm">
        <p className="font-semibold">
          <span className="mr-1 inline-grid h-5 w-5 place-items-center rounded-full bg-accent text-xs text-bg">{n}</span>
          {title}
        </p>
        <div className="mt-1 text-muted">{children}</div>
      </div>
    </li>
  );
}
const SafariBar = ({ hi }: { hi: "share" | "none" }) => (
  <div className="w-full rounded-md border border-line bg-panel px-1.5 py-1">
    <div className="mb-1 h-2 rounded bg-line/70" />
    <div className="flex items-center justify-between text-muted">
      <span className="text-[10px]">‹ ›</span>
      <span className={`rounded p-0.5 ${hi === "share" ? "bg-accent text-bg ring-2 ring-accent/40" : ""}`}>
        <IconShare className="h-4 w-4" />
      </span>
      <span className="text-[10px]">⧉</span>
    </div>
  </div>
);

export function InstallGuide() {
  const { plat, canPrompt, prompt } = useInstall();
  const [done, setDone] = useState(false);
  return (
    <div className="space-y-6">
      {plat === "installed" && <p className="rounded-lg bg-accent-soft p-3 text-sm">O app já está instalado e aberto em tela cheia neste aparelho.</p>}
      <section>
        <h2 className="font-serif text-xl font-semibold">Android (Chrome)</h2>
        {canPrompt ? (
          <button onClick={async () => setDone(await prompt())} className="mt-2 flex items-center gap-2 rounded-xl bg-accent px-4 py-3 font-medium text-bg">
            <IconDownload className="h-5 w-5" /> Instalar agora
          </button>
        ) : (
          <p className="mt-1 text-sm text-muted">
            No Chrome, toque em ⋮ (menu) → <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>. Quando o Chrome permitir, aparece aqui um botão
            “Instalar agora”.
          </p>
        )}
        {done && <p className="mt-2 text-sm text-accent">Instalado. Procure o ícone na tela inicial.</p>}
      </section>
      <section>
        <h2 className="font-serif text-xl font-semibold">iPhone e iPad (Safari)</h2>
        {plat === "ios-other" && <p className="mt-1 rounded bg-hl/40 p-2 text-sm">Abra este endereço no Safari: no iPhone, só o Safari adiciona apps à Tela de Início.</p>}
        <ol className="mt-2 space-y-2">
          <Step n={1} title="Toque em Compartilhar" pic={<SafariBar hi="share" />}>
            O botão com um quadrado e uma seta para cima, na barra de baixo do Safari (no iPad, no alto).
          </Step>
          <Step
            n={2}
            title="Adicionar à Tela de Início"
            pic={
              <div className="w-full space-y-1 rounded-md border border-line bg-panel p-1.5 text-[10px]">
                <div className="h-2 rounded bg-line/70" />
                <div className="flex items-center justify-between rounded bg-accent px-1 py-0.5 text-bg">
                  Adicionar à Tela de Início <IconPlusSquare className="h-3.5 w-3.5" />
                </div>
                <div className="h-2 rounded bg-line/70" />
              </div>
            }
          >
            Role a lista de opções para baixo até encontrar <b>Adicionar à Tela de Início</b>.
          </Step>
          <Step
            n={3}
            title="Toque em Adicionar"
            pic={
              <div className="w-full rounded-md border border-line bg-panel p-1.5 text-center text-[10px]">
                <img src="/icons/icon-192.png" alt="" className="mx-auto h-8 w-8 rounded-lg" />
                <div className="mt-1">Bíblia</div>
                <div className="mt-1 rounded bg-accent px-1 py-0.5 text-bg">Adicionar</div>
              </div>
            }
          >
            O ícone aparece na Tela de Início e o app abre em tela cheia, sem a barra do navegador.
          </Step>
        </ol>
      </section>
      <section className="text-sm text-muted">
        <h2 className="font-serif text-xl font-semibold text-ink">Computador</h2>
        No Chrome ou Edge, clique no ícone de instalar na barra de endereço (à direita) ou no menu → <b>Instalar Bíblia Reformada</b>.
      </section>
    </div>
  );
}
