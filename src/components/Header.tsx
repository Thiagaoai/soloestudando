"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PassageSearch } from "./PassageSearch";
import { LANGS, useLang, useT, DEFAULT_VERSION } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { signOut, useAuth } from "@/lib/auth";
import { IconUser } from "./Icons";
import { Logo } from "./Brand";

// navegação do computador (no celular, a barra de baixo e o "Mais" cuidam disso)
// no computador: as seções principais à vista; as demais no menu "Mais"
const NAV_MORE = [
  { href: "/temas", label: "Temas" },
  { href: "/planos", label: "Planos de leitura" },
  { href: "/pessoas", label: "Pessoas" },
  { href: "/lugares", label: "Lugares e mapa" },
  { href: "/linha-do-tempo", label: "Cronologia" },
  { href: "/busca", label: "Busca" },
  { href: "/estudo-do-dia/lista", label: "Agenda do Estudo do dia" },
  { href: "/instalar", label: "Instalar app" },
  { href: "/fontes", label: "Fontes e licenças" },
];

function MoreMenu() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="rounded px-2.5 py-1.5 text-sm text-muted hover:bg-accent-soft hover:text-ink">
        Mais ▾
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-50 w-56 rounded-xl border border-line bg-panel p-1.5 text-sm">
          {[{ href: "/confissoes", label: t("navConfessions") }, { href: "/meu-estudo", label: "Meu estudo" }, ...NAV_MORE].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-accent-soft">
              {n.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function useTheme(): [boolean, () => void] {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      let selected: string | null = null;
      try { selected = localStorage.getItem("br-theme"); } catch {}
      const active = selected === "dark" || (selected !== "light" && media.matches);
      document.documentElement.classList.toggle("dark", active);
      setDark(active);
      const color = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => { meta.content = color; });
    };
    apply();
    media.addEventListener("change", apply);
    window.addEventListener("storage", apply);
    window.addEventListener("br-theme", apply);
    return () => {
      media.removeEventListener("change", apply);
      window.removeEventListener("storage", apply);
      window.removeEventListener("br-theme", apply);
    };
  }, []);
  const toggle = () => {
    const d = !document.documentElement.classList.contains("dark");
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
    try {
      localStorage.setItem("br-theme", d ? "dark" : "light");
      window.dispatchEvent(new Event("br-theme"));
    } catch {}
  };
  return [dark, toggle];
}

export function LangSelect({ className = "" }: { className?: string }) {
  const t = useT();
  const [lang, setLang] = useLang();
  const [, setPrefs] = usePrefs();
  return (
    <select
      value={lang}
      onChange={(e) => {
        const l = e.target.value as "pt" | "en" | "es";
        setLang(l);
        setPrefs({ readVersion: DEFAULT_VERSION[l] });
      }}
      className={`rounded border border-line bg-panel px-1 py-1 text-xs ${className}`}
      aria-label={t("language")}
      title={t("language")}
    >
      {LANGS.map((l) => (
        <option key={l.id} value={l.id}>
          {l.short}
        </option>
      ))}
    </select>
  );
}

/** "Entrar" para quem não está logado; ícone da conta (e-mail, Meu estudo, Sair) para quem está. */
export function AccountButton() {
  const { ready, email } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);
  if (!ready) return <span className="h-9 w-[4.5rem] shrink-0" aria-hidden />;
  if (!email)
    return (
      <Link href="/entrar" className="shrink-0 rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent">
        Entrar
      </Link>
    );
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen(!open)}
        aria-label={`Conta: ${email}`}
        aria-expanded={open}
        className="grid h-9 w-9 place-items-center rounded-full bg-accent-soft font-semibold uppercase text-accent ring-1 ring-accent/30"
      >
        {email[0]}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-64 rounded-xl border border-line bg-panel p-2 text-sm">
          <div className="flex items-center gap-2 border-b border-line px-2 pb-2">
            <IconUser className="h-5 w-5 text-muted" />
            <span className="min-w-0 truncate" title={email}>
              {email}
            </span>
          </div>
          <Link href="/meu-estudo" onClick={() => setOpen(false)} className="mt-1 block rounded-lg px-2 py-2 hover:bg-accent-soft">
            Meu estudo
          </Link>
          <button
            onClick={async () => {
              setOpen(false);
              await signOut();
            }}
            className="block w-full rounded-lg px-2 py-2 text-left hover:bg-accent-soft"
          >
            Sair
          </button>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const t = useT();
  const path = usePathname() || "/";
  const [dark, toggle] = useTheme();
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
        <Link href="/" className="flex shrink-0 items-center" aria-label="Solo Estudando, início">
          <Logo size={34} word={false} className="sm:hidden" />
          <Logo size={34} className="hidden sm:flex" />
        </Link>
        <div className="min-w-0 flex-1 xl:min-w-[13rem]">
          <PassageSearch compact />
        </div>
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Seções">
          {[
            { href: "/estudo-do-dia", label: "Estudo do dia", on: path.startsWith("/estudo-do-dia") },
            { href: "/livros", label: t("navBooks"), on: path.startsWith("/livros") || (path.startsWith("/estudo/") && !path.startsWith("/estudo-do-dia")) },
            { href: "/biblioteca", label: t("navLibrary"), on: path.startsWith("/biblioteca") },
          ].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={n.on ? "page" : undefined}
              className={`whitespace-nowrap border-b-2 px-2 py-1.5 text-sm ${n.on ? "border-accent font-semibold text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {n.label}
            </Link>
          ))}
          <MoreMenu />
        </nav>
        {/* Knox, o assistente, sempre à vista no computador (no celular está na barra de baixo) */}
        <Link
          href="/assistente"
          aria-current={path.startsWith("/assistente") ? "page" : undefined}
          className="hidden shrink-0 px-2 py-1.5 text-sm font-semibold text-accent hover:underline lg:block"
        >
          Knox
        </Link>
        <LangSelect className="hidden lg:block" />
        <button onClick={toggle} className="hidden rounded px-2 py-1.5 text-sm text-muted hover:bg-accent-soft lg:block" aria-label={t("theme")} title={t("theme")}>
          {dark ? "☀︎" : "☾"}
        </button>
        <AccountButton />
      </div>
    </header>
  );
}
